# tibetan-calendar-temporal

Tibetan calendar computation engine — Phugpa and Bhutanese traditions. Pure TypeScript, zero runtime
dependencies, built on Temporal.

This file states each rule and why it exists, with at most one example.
The incident behind a rule belongs in its commit message or decision record, not here.

- **Every document, grouped by reader**: [docs/README.md](docs/README.md) — consumer documents at the
  top of `docs/`, contributor documents in `docs/development/`, provenance in `docs/sources/`
- Every rule, and **what fails when you break it**: [docs/development/coding-standards.md](docs/development/coding-standards.md) —
  the enforcement map. This file says *why* a rule exists; that one says whether a machine catches it
- **How the calendar works**: [docs/how-it-is-calculated.md](docs/how-it-is-calculated.md) — read it
  before touching the arithmetic or arguing about a divergent date
- Architecture, API design, core types: [docs/development/architecture.md](docs/development/architecture.md)
- **Consumer guide**: [docs/guide.md](docs/guide.md) — ships to npm; its examples are contract,
  asserted by `test/guide.test.ts`
- **What is validated, over which years**: [docs/why-trust-these-dates.md](docs/why-trust-these-dates.md)
  — ships to npm. **It and `docs/development/testing.md` are the only documents that may quote a validation
  window**; everything else links to them
- **FPMT's calendar**: [docs/sources/fpmt-calendar.md](docs/sources/fpmt-calendar.md) — not shipped; FPMT-specific
  validation reports its window there, not in `why-trust-these-dates.md`
- **Observances**: [docs/observances.md](docs/observances.md) — not shipped. Levels are declared by
  the config, there is no `kind`; its practice knowledge is marked as Andreas' and unsourced — keep it marked
- Other implementations: [docs/other-implementations.md](docs/other-implementations.md) — public
  metadata only, **no competitor source is ever read**
- Testing strategy and every validation window: [docs/development/testing.md](docs/development/testing.md)
- **Every source checked against, and its lineage**: [docs/sources/validation-sources.md](docs/sources/validation-sources.md)
  — read **before** treating a new source as corroboration. Two sources in one lineage agreeing tells
  you nothing; it also lists rejected sources so dead ends are not re-walked
- What differs between traditions, and two source traps: [docs/sources/traditions.md](docs/sources/traditions.md)
- Provenance of every name string: [docs/names/](docs/names/) — `vocabulary.md`, `rabjung.md`, and a
  sourcing record per verifier (`rabjung-sourcing.md`, `month-and-yoga-sourcing.md`, whose status
  header says which decisions the code enforces, `mansion-and-trigram-sourcing.md`,
  `observance-sourcing.md`). Read the relevant one before treating a new source as corroboration for a name
- **How the name verifiers work**: [docs/names/verifiers.md](docs/names/verifiers.md)
- **How to prove a check, harness, probe or document suite measures anything**:
  [docs/development/verification-craft.md](docs/development/verification-craft.md) — read it before touching
  `scripts/check-conventions.mjs`, a generator, a validation predicate or a document suite
- Phases, the pre-v1.0.0 checklist and open items: docs/development/roadmap.md — before any release, search it for "next release"
- Contributor rules, dev setup: [CONTRIBUTING.md](CONTRIBUTING.md)
- Decision records: [docs/decisions/](docs/decisions/)

## Clean-room constraint — read this first

**Do NOT read, open, fetch, or reference the source code of `eszthoff/tibetan-date-calculator`
or `eszthoff/tibetan-calendar-temporal`.** The reason is **evidence, not licence risk**: the commit
history is this project's proof of independent derivation from Janson, worth exactly as much as the
claim that nobody here has read the alternative. Reading it cannot be undone or disproved.
Do not argue it from licence: `tibetan-date-calculator` declares MIT, which is a grant.

Permitted: running those libraries locally and comparing *computed dates* (facts) against ours, and
reading their public metadata — the README (for API ideas), npm registry metadata and the published
tarball's file listing, none of which is source. Not permitted: copying algorithms, variable names or code
structure, forking either, or referencing their internal decisions.
The same holds for christian-steinert's site and the Lotsawa House calculator: read what they serve, an API's JSON or a page's rendered text, never a page's HTML, which carries their scripts.

**Never add one of them as a devDependency.** A dependency is read by tooling, diffed in review and
vendored into caches, so "installed but not read" cannot be attested. `scripts/fetch-eszthoff-fixtures.mjs`
resolves the package from the *caller's working directory*, installed in a scratch directory outside
the repo. **That is the rule for any generation-time package** — the EWTS converters, `temporal-polyfill`:
the zero-dependency claim runs through the lockfile as well as the runtime.

Keep `src/` commits incremental and tied to the paper's sections; never squash the build. Docs are
the opposite: batch edits into meaningful units.

### Janson is the sole source for the arithmetic, not for data

Implement the calendar arithmetic — epochs, mean motions, correction tables, leap-month and
skipped-day rules — solely from Svante Janson, "Tibetan Calendar Mathematics" (arXiv:1401.6285).
A second source there means reconciling two formulas for one number. The rule does **not** govern shipped **data**: observance rules cite
FPMT, names cite Wiktionary, THL, CLDR, Csoma, Monier-Williams and wisdomlib, and Henning's
lunar-mansion element table is an ordinary citation chain, since Janson cites Henning for it.
Do not confuse this rule with the clean-room constraint, which is about two named implementations.

**Read the LaTeX source, never PDF-extracted text.** Fetch with
`curl -L -o 1401.6285.gz https://arxiv.org/e-print/1401.6285`, then `gzip -dc` to `tibet.tex`.
**`-L` is not optional**: without it curl saves a 215-byte redirect page and the failure surfaces
later as "label not found". Keep it outside the repository (arXiv's licence does not grant
redistribution); `.gitignore` ignores `*.tgz` but **deliberately not `*.gz`**, so a stray copy stays
visible in `git status`. Do not "tidy" the two together.

`pdftotext` silently drops `⌊⌋`, `⌈⌉`, `≤`, `≥` and Greek constants, and has produced three wrong
formulas here, each a plausible calendar that is quietly wrong. Derive no formula from PDF text, and
accept no mitigation that depends on "checking the rendered PDF" unless a renderer is installed.
**Janson's LaTeX comments carry worked examples absent from the paper** — the `a₂` fork was settled by
one. When a question looks unanswerable, grep the comments.

**Cite by section and content, never by number.** `T12` and `T60` are LaTeX *labels*, not table
numbers, and equation numbers exist only at render time. Write "§5, the inverse problem" or quote the
constant's mixed-radix form (`m₁ = 29;31,50,0,480 ⟨60,60,6,707⟩`) — both are greppable.

**Janson is not always self-consistent, and not always independent**, so for **names** a single
Janson table is not sufficient: the name verifiers require independent checks, and a source's
lineage decides whether it is one (his sixty-year table is Henning's, so the two are one witness).
Corrections live in the verifiers as self-invalidating data; never patch a name by editing
`src/names.ts`. Two notation traps, the semicolon-versus-comma mixed radix and the epoch table one
mean lunar month off a `TraditionConfig`'s, are in [docs/sources/traditions.md](docs/sources/traditions.md).

### Fixtures are generated, not transcribed

Every fixture in `test/fixtures/` comes from a script in `scripts/` — the Janson fixtures from
`extract-janson-fixtures.mjs` (which parses the LaTeX), the `crosscheck-*.ts` data, `bhutan.ts` and
`fpmt-observances.ts` from their `fetch-*` scripts, the name fixtures from the five name verifiers.
Re-run the script; never edit the output. Hand-copying is how a one-day error reaches the primary
correctness gate. Parse a source's markup, never a summarised rendering.

**Four exceptions are hand-curated**, and the test is narrow: the authority publishes **nothing
usable to parse**, so a generator could only wrap a lossy reading. "Inconvenient to parse" is not the
test. They are `fpmt-holy-days.ts` (prose announcements), `rgob.ts` (a scanned PDF with no text layer,
the only non-Henning Bhutanese source, its numerals **read by a human on purpose**),
`henning-six-seasons.ts` (a scan whose OCR shifts columns against rows, pairing confirmed by eye) and
`drukpa-app.ts` (a phone app's screen, read by two AI models and then compared with the app by Andreas).
Each file's header holds its justification. **Do not regenerate, extend from a machine reading that no
person has checked, or delete any of them.**

`test/fixtures/crosscheck-row.ts` declares only types, so it is exempt from provenance; do not widen
that exemption to a file declaring a `const`. It stays in `test/fixtures/` because
**every file there imports only from `test/fixtures/`** — that closure makes "fixtures do not depend
on the engine" true by inspection, and
[docs/decisions/2026-08-16-exported-means-validated.md](docs/decisions/2026-08-16-exported-means-validated.md)
rests on it.

`scripts/rabjung-names.data.json` holds the one **authored** column of `docs/names/rabjung.md` and is
not a fixture; keep it out of `test/fixtures/` and every other column generated, so sourced and
authored columns stay distinguishable. `word-boundaries.data.json` and `nasal-rulings.data.json` are
authored guards, not evidence. **House conventions govern prose; a published standard (THL
Simplified) governs a shipped or tabulated data column**, because house style cannot be verified.

**Each compared calendar's settings have one home, `scripts/evidence/holy-day-agreement/settings.ts`.**
`PREDICTED` is never edited after the century run, so a miss stays a miss; a setting seen later goes
in `OBSERVED` and a single departure in `ONE_OFFS`, each citing its `calendar-findings.md` entry, and
`test/holy-day-settings.test.ts` fails until every recorded placement is accounted for.
**The trust page's two holy-day tables are written by `pageTable()` in `test/support/holy-day-page-tables.ts`**: when a setting
changes, print it from a throwaway test and paste the result; never edit a row by hand, because the claim's failure message is lower-cased.

### Quote the right window

Validation windows live in `docs/development/testing.md`; cite the window whenever citing an agreement, and
never quote one from this file. Three windows must not be confused:

- **Dates** — the union of the external sources.
- **Observances, and full and new moons** — narrower: `fpmt-observances.ts` carries FPMT's labels and
  moon icons. Moon agreement is with FPMT's icons, which follow the Tibetan calendar, not astronomy (`scripts/evidence/fpmt-moons/`); count moons, not icons.
  Rabten Choeling's calendar is the exception, with a wider window of its own: `rabten-sojong.ts` holds its sojong schedule and `rabten-holy-days.ts` its holy days, Guru Puja days and moons, the holy days under conventions read from its dates and the sojong rule as `docs/development/testing.md` sets it out.
  christian-steinert's, Lotsawa House's and the Drukpa app's holy days are checked by tests over their own fixture windows, each under settings read from its dates; each window is in `docs/development/testing.md`.
  Where calendars put a holy day on a doubled or skipped date is tabled in `docs/observances.md`.
- **`./astrology` attributes** — neither. The cycles are checked only against Janson's own tables (not
  external corroboration); the lunar mansion and yoga favourability are checked for Phugpa only, with their own agreement figures
  and an unexplained residual; the yoga grading's membership is inferred from list order. Never call
  the mansion "validated" without its figure and residual.

When a layer lands, check `docs/why-trust-these-dates.md` for a sentence it has made false.
Before explaining a residual by a formula, check whether the source uses the same formula.

## Non-negotiable technical rules

- **Temporal only.** `Temporal.PlainDate` everywhere. Never `Date`.
- **Integer arithmetic only.** Integer division with fixed denominators; no floating point anywhere —
  it is what makes results deterministic across platforms.
- **Zero runtime dependencies.** Temporal is a built-in; the engine depends on nothing.
- **ESM only.** `"type": "module"`. No dual CJS build and no UMD: `require()` already loads the
  package on Node 26, and a second build is a second module instance, splitting the per-config
  caches and making `=== PHUGPA_A2_ROUNDED` false. So **never add a top-level `await`** — it breaks every
  CommonJS consumer, a major-version change; `test:pack` requires each subpath and catches it.
- **Boundary and guard code has one named home; a new subsystem must not write its own.** Copies drift
  (shipping messages that misdescribe their own function) or are borrowed (an export reporting errors
  under another's name, pinned by `test/error-subjects.test.ts`). The homes: `assertSafeYear`,
  `assertSafeIntegerArgument`, `assertNonEmptyString`, `isRecord`, `assertQueryOptions`,
  `assertKnownKeys`, `keysOf`, `readingCallersObject`, `validatedPrivateCopy`, `describe` and `ROYAL_ERA_HINT` in
  `src/errors.ts`; `assertTibetanShape`, `assertTibetanRanges` and `assertTibetanWeekday` in
  `src/types.ts`; `weekdayOffsetOf` in `src/names.ts`;
  `asWesternDay`, `monthCountFor` and `julianDayOfFields` in `src/computation/conversion.ts`;
  `boundedMonth` and `boundedMonthDays` in `src/months.ts`. Rule 14 catches copy-paste, not re-implementation, so at review
  ask: **which boundary helpers did you write, and did one already exist?**
- **`assertTibetanShape` reads each field of the caller's date or month once** and returns a frozen,
  branded snapshot; everything after it takes the snapshot. A getter can answer differently the
  second time. A read that throws is `TCT_INVALID_ARGUMENT`. A new export taking a date or month goes
  in `test/caller-reads.test.ts`'s table.
- **A caller's Western date is copied, never used as handed in.** `toNativePlainDate` reads the
  calendar through the intrinsic `calendarId` getter, then returns `Temporal.PlainDate.from` of it:
  a subclass's `since`, `year` or `calendarId` would otherwise answer for the date, and copying
  first is wrong too, because `from` reads a forwarding Proxy's *fields*. Pinned in
  `test/temporal-kind.test.ts`.
- **Identity checks against `Temporal` live only in `src/temporal-kind.ts`** (rule 15). The rule
  catches the idiom, not every alias — a ratchet, not a proof. That file must keep a literal
  `instanceof Temporal.<Type>` in code, which the checker's self-test anchors on; routing every check
  through a helper makes `check:conventions` refuse to run.
- **Pure stateless functions**, measured by what a **caller** can observe. Memoising is allowed
  (`scalingFor`, the config validators, `monthsFor`); do not delete a cache for offending the word
  "stateless". A cache must **key on the config, not just the year**; **never hand out shared mutable
  state**: every object a function returns, and every object reachable from it, is frozen and typed
  `readonly`; only the array a function itself returns is fresh and the caller's to sort or splice,
  and a `Temporal` object is left as Temporal makes it (`test/frozen-results.test.ts`);
  and **be bounded** (`monthsFor` keeps 64 years per config, LRU, pinned by identity in
  `test/months.test.ts`).
- **Tradition constants are injected** via `TraditionConfig`, never hardcoded. v1 ships `PHUGPA_A2_ROUNDED`,
  `PHUGPA_A2_EXACT`, `BHUTAN_A2_ROUNDED` and `BHUTAN_A2_EXACT`; Tsurphu and Mongolian must stay addable without touching the calendar rules. Tsurphu is not addable yet: built from Janson's constants, its epoch lies outside the exact range and the config is refused (roadmap, the Tsurphu entry). **Inject the rules, not only the numbers** — the leap-month rule is
  `leapIndexThreshold`, and a hardcoded rule yields wrong leap months with no error. **Anything derived
  from the constants is derived per config** (`ScaledTradition.searchHalfWidth`, not a literal `3`);
  Phugpa-specific assertions belong in tests.
- **Shifting a config's `epochYear` only renames years.** `β` has no `epochYear` term and `γ*`
  absorbs the shift, so every month keeps its lunation and its leap status. A test config meant to
  move months varies `intercalationIndexAtEpoch` or `epochMonth`; a search over shifted epoch years
  for a new case can never find one.
- **A docblock example on a function taking a `TraditionConfig` states one tradition's answer and says
  which.** Check structural claims against Bhutan, where versions diverge most (a Bhutanese leap month
  *follows* its regular month). Quote a varied figure with the constant it varies:
  `leapMonthNumberFor(2151)` is 6 for Phugpa, and varying `leapIndexThreshold` alone gives Bhutanese 10,
  while the shipped `BHUTAN_A2_ROUNDED` gives 8.
- **A rule that walks outward from a date needs a stated bound under every convention value**, and a
  refusal is a legitimate bound. Pin it with a test naming the setting.
- **A new layer reusing an existing accessor inherits its tradition-dependence.** Ask which comes with
  the call and whether a source establishes it; where none does, refuse — as the elemental yoga does
  under a nonzero `naming.weekdayOffset`.
- **The shipped configs are deeply frozen** — `PHUGPA_A2_ROUNDED`, `PHUGPA_A2_EXACT`, `BHUTAN_A2_ROUNDED`, `BHUTAN_A2_EXACT`,
  `EXAMPLE_OBSERVANCES` through `deepFreeze` in `src/freeze.ts` — because a spread a keystroke off
  mutates the singleton for everyone. Do not unfreeze one to ease a test.

### The public surface

- **Only the barrels make a name API.** Exporting from a module under `src/` does not.
  [docs/decisions/2026-08-12-public-surface.md](docs/decisions/2026-08-12-public-surface.md) governs:
  the **wrong-or-impossible** test applies to computation internals and contested conventions; a thin
  composition over public functions is judged by whether calendar libraries normally provide it **and**
  it has one obvious semantics. Do not cite the record to refuse a convenience; two defensible answers
  means injected config.
- `test/public-api.test.ts` pins runtime names and kinds; a failure means the surface changed — decide
  whether that was intended. `test/docblock-examples.test.ts` asserts every valued `@example`, **is
  maintained by hand and nothing checks it is complete**: add the `expect` in the same commit as the example.
- **Types and signatures are invisible to those suites.** Rules 13 and 16 hold the barrels against
  the README's lists ([docs/development/coding-standards.md](docs/development/coding-standards.md)), but **a type declared in a
  barrel's body is invisible to them**, so declare types in a module and re-export them
  (`DayAttributes` lives in `src/astrology/types.ts`). Prose describing a type's fields is unguarded:
  removing or renaming a type needs a hand sweep of `docs/development/architecture.md`, `docs/guide.md` and
  docblocks (re-count the shapes with `grep -c '^interface ' docs/development/architecture.md`).
  **`docs/development/architecture.md`'s shapes are complete — every field**; adding a field to an exported type
  includes its shape there.
- **A type the package returns is frozen and `readonly`.** The exported constants are deeply frozen,
  the package never freezes an object you pass in (it copies or reads it), and
  `SkippedDayError.requested` is a frozen copy when the package throws it. On a type that is also an
  input, such as `TibetanName`, `Rational` or `MeanMotion`, `readonly` means the package never
  writes to it, and adding it is a compile break listed in the CHANGELOG; the input bags stay
  mutable. `test/frozen-results.test.ts` holds both halves, at runtime and at typecheck, and a new
  export needs a row in it.
- **Before changing a signature, count the call sites that actually break and put the number in the
  commit message.** The compiler finds them only after you have decided the change was small.
  A figure written here before the work is an estimate; re-measure it when the work lands.
- **A widening is not additive if the new arm is structurally ambiguous with an existing one.** A
  parameter spanning two calendars accepts only shapes that say which they mean — a `Temporal` instance
  or a resolved `TibetanDate`, never loose fields. One-calendar functions (`addDays`, `daysBetween`,
  `addMonthsToDate`) keep loose fields: **put the guard where the ambiguity is**. Ship narrow; widening
  later is free, narrowing never is.
- **An exported config is named `<VERSION>_A2_<ROUNDED|EXACT>`**, after the calendar version and the one
  constant in which a pair differs, and its `id` is the same in kebab case; Tsurphu and Mongolian would follow
  it. State agreement with a source as a fact about the config, never about "the default", which can change.
- **A `TraditionConfig` is exported only once its dates are checked against an external calendar**,
  and its docblock says what that check was (a day-by-day tiling vs a sample). A suite in
  `test/validation/` must **import** it (rule 10; its reach is in
  [docs/development/coding-standards.md](docs/development/coding-standards.md)). Expressing a tradition, validating its leap months and
  validating its dates are three claims: Tsurphu and Mongolian stay unexported. Self-consistency is not
  a substitute.
  [docs/decisions/2026-08-16-exported-means-validated.md](docs/decisions/2026-08-16-exported-means-validated.md).

### Errors

- **Errors carry codes; do not add an error class.** Throw through `rangeError`/`codedError` in
  `src/errors.ts`, never a bare `new RangeError`. `SkippedDayError` is the only class. Discharge a
  `noUncheckedIndexedAccess` widening with `assertInternal`, never a cast. **A code has one error type**:
  throwing an existing code from a new site, use the constructor its first site used.
- Codes are contract, message text is not: assert on codes. `tibetanDateExists` swallows by
  **allowlist** — `SkippedDayError` by class, plus `TCT_FIELD_OUT_OF_RANGE` and `TCT_NO_SUCH_LEAP_MONTH`;
  everything else rethrows, `TCT_SKIPPED_DAY` without the class included. Never a denylist. This rule is
  stated in many places: find them by the export's **name**, never by a phrase.
  [docs/decisions/2026-08-12-error-codes-not-classes.md](docs/decisions/2026-08-12-error-codes-not-classes.md).
- `TCT_FIELD_OUT_OF_RANGE`: a **number** is wrong. `TCT_INVALID_ARGUMENT`: the argument is the wrong
  **kind of thing**; a new shape check uses this one. A bare-number argument that is not a number
  deliberately keeps the range code (`tibetanWeekday(null)`):
  [docs/decisions/2026-08-15-argument-errors-split.md](docs/decisions/2026-08-15-argument-errors-split.md).
  `TCT_ATTRIBUTE_NOT_SOURCED`: the input is fine and **no source gives the answer** — off the allowlist,
  reached by a tradition with no `naming.monthAnimals` (month and lunar-day attributes) or a nonzero
  `naming.weekdayOffset` (the yoga), never by asking "is this Bhutan".
  A composition may report it as `null` (`attributesFor` does).
- **With two bad arguments the refusal order is the shape, then the tradition, then the range**;
  a bare number has no shape, so the tradition comes first, and an options bag is read before the
  tradition it carries. Which code wins is contract, and `tibetanDateExists` depends on it.
  `test/error-subjects.test.ts` holds one row per export; a new export taking a tradition adds one.

### How a tradition is passed: seven points, approved by Andreas

(1) A `TraditionConfig` is always named `tradition`. (2) As a function's only choice, it is the last
positional parameter: `f(x, tradition?)`. (3) With two or more choices, all go in one bag extending
`TraditionOptions`. (4) `TraditionOptions` holds only `tradition`. (5) Bags refuse unknown keys,
`TCT_INVALID_ARGUMENT` naming the key. (6) A new choice is optional and its default reproduces the old
behaviour, pinned by a test. (7) A one-choice function gaining a second converts to a bag — breaking
after 1.0.0. A consumer cannot be asked to know which entry point a function is on.
`./observances` takes the `ObservanceConfig` positionally, so no bag carries both.
[docs/decisions/2026-09-24-how-a-tradition-is-passed.md](docs/decisions/2026-09-24-how-a-tradition-is-passed.md).

**A bag is a new argument boundary and needs its own guard**; read it with `=== undefined`, never `??`
(which silently turns an explicit `null` into the default); and **refuse an array**, as
`assertQueryOptions` does. `test/navigation.test.ts` pins both null fields, `{ tradition: null }` and
`{ overflow: null }`.

### Validators and guards

**Every consumer config gets a validator, and every export gets a guard.** A field declared
**required** is rejected when absent, not merely when wrong. The whole exported surface is the
boundary: an internal caller that skips a guard uses a separate name (`isoFromJulianDayUnchecked`,
`julianDayFromIsoUnchecked`, `tibetanFromJulianDay`). **Engine loops never call the public
`isoToTibetan` or `julianDayFromIso` on a date or Julian day they built**: each such call copies the
day again, which cost 10–17% across the observance benches (`bench/RESULTS.md`, "The `PlainDate`
copy"); `test/temporal-kind.test.ts` counts the copies.
**A closed-union parameter still needs its guard** — JavaScript callers exist. Render an unchecked value
through `describe`, never a bare `${}`. `test/hostile-inputs.test.ts` holds every export to never
escaping uncoded; probe with **one throwing trap at a time**.

## Environment

Node 26 required — Temporal is enabled by default from 26.0.0.

**On Windows, run Vitest and `npm` from PowerShell, not Git Bash's `/d/…` path.** From Git Bash every
test file fails at collection with `Cannot read properties of undefined (reading 'config')`. A total
failure naming no assertion is the tell.

The published package declares `engines: ">=26"` **and** guards at import time (`conversion.ts` touches
`Temporal` at module evaluation), with a message naming Node 26, `--harmony-temporal` and
`temporal-polyfill/global`. They cover different failures; keep both.

**Testing under a polyfill needs `installImplementation()`** from `temporal-polyfill/shim` (or
`temporal-polyfill/implementation` for a genuinely second class): `/global` and the main export are
no-ops beside a native `Temporal`. Resolve them from a scratch directory outside the repo. Playwright's
WebKit has a native `Temporal`; Safari has one only from 27.3 (December 2026). Evidence: `docs/development/testing.md`, *Under a polyfill*.

**Temporal has no user-defined calendars**; do not attempt a calendar adapter —
[docs/decisions/2026-08-11-temporal-custom-calendars.md](docs/decisions/2026-08-11-temporal-custom-calendars.md).

**TypeScript 7 is load-bearing**: it ships `lib.esnext.temporal.d.ts`, hence
`"lib": ["ES2024", "ESNext.Temporal"]`. Do not downgrade it or install any Temporal typings package —
the published `.d.ts` references the global. **VS Code's four errors in the tsconfigs are its stale
schema**; both configs name schemastore's schema, and a local, gitignored `.vscode/settings.json` points
the editor there. Do not edit the configs to satisfy it.

**`scripts/indic.ts` may use only erasable TypeScript syntax**: an `.mjs` generator loads it under
Node's erase-only type stripping (`erasableSyntaxOnly` catches violations at typecheck); `allowImportingTsExtensions` is legal only under `noEmit`, which is why `tsconfig.build.json` turns it off.

**No bundler.** `tsc` alone, so `dist/` mirrors `src/` for the subpath exports —
[docs/decisions/2026-08-11-build-tooling.md](docs/decisions/2026-08-11-build-tooling.md).

## Commands

`npm run lint`, `lint:md`, `check:links`, `check:conventions`, `test:conventions`, `typecheck`,
`build`, `test`, `check:publish`, `test:pack` — CI runs all ten in that order.

**A git worktree under `.claude/worktrees/` makes `npm run lint` fail on the main checkout**: Biome finds its
`biome.json` as a second root configuration. Remove a merged worktree before reading a lint failure on `main`.

- **`check:conventions`** enforces the rules lint, typecheck and the suite cannot see; what each rule
  covers is in [docs/development/coding-standards.md](docs/development/coding-standards.md). When you add a rule here, check
  whether the script can hold it, and write the failing case first. **Judge it by its exit code**:
  its last line can be blank on failure. Rule 14 reads each overload signature as a function, so
  overloads sharing one implementation trip it — write one generic function instead.
- **`test:conventions`** is the only proof `check:conventions` still reports: one mutation row per
  rule, after an unmutated control. Not in `npm test`; run it when you touch the checker **or a file
  a row mutates** (`src/temporal-kind.ts`, the guards in `src/errors.ts`), because a row whose target
  moved fails only here. "Mutation target not found" means a commit moved the row's text — repoint
  the row. A new rule needs a new row. It lives at `test/` root, not `scripts/`, because Rule 7 accepts a fixture any script directly in `scripts/` names, and the harness names `fixtures/bhutan.js`.
- **`lint:md`** does not check semantic line breaks.
- **`check:publish` and `test:pack` are the only checks that see the published package.** `test:pack`
  packs without building (proving `prepack`), installs outside the repo and asserts values through all
  three subpaths. `attw` runs `--profile esm-only`: do not add `main` to green a row.
- **`check:links`** validates relative links and fragments, and this repository's own `blob/main` URLs
  offline; fix inbound links in the same commit.
  Its anchors come from `scripts/heading-slug.ts`, which reproduces GitHub's (`github-slugger`) and is
  pinned by fixed examples in `test/docs-contents.test.ts`: a subscript is dropped (`a₂` → `a`), and each
  space becomes its own hyphen, so an em dash or `67 : 65` gives a double hyphen. Change the slug only with those examples.

**Seven release-time commands are outside CI**: `coverage`, `bench`, and the five `verify:*` name
verifiers ([docs/development/coding-standards.md](docs/development/coding-standards.md) lists them). The verifiers' committed
fixtures are what gate a push. **Run them one at a time** (THL answers parallel runs with 503s), **run Biome on their output after every run**, and
restore a fixture that differs only by its date stamp. Details: [docs/names/verifiers.md](docs/names/verifiers.md).

- **`coverage`** is ungated, and slow tests can pass `test` and time out under it: give any
  multi-century test an explicit timeout. Read what it *reports* — an unreachable line or uncovered
  branch is a finding.
- **`bench`** lives in `bench/`, not `test/`: a directory under `test/` must mirror one under `src/`
  (plus `validation`, `fixtures`, `support`). **A performance number may be quoted only with its
  harness** in `bench/RESULTS.md`. **The README, the guide's "The cost in time" and `getObservances`'
  docblock quote the latest re-record**: a re-record updates all three. **That re-record's own table
  says "Quote these", so it is quoted too**: a change that moves any of its rows adds a dated section
  to `bench/RESULTS.md` and marks the row superseded, even when none of the three quoted figures
  moves. Compare by alternating twice —
  before, after, before, after — and read adjacent runs: drift on a busy machine runs one way, so a
  single before/after/before still reads it as a cost. No regression threshold, not in CI. `package.json#files` excludes `bench/`; `tsconfig.json` and
  `biome.json` include it deliberately.

## Releasing

Published since 1.0.0 (2026-11-22), so SemVer binds: a change that breaks a consumer needs a major version.
The procedure is in [CONTRIBUTING.md](CONTRIBUTING.md), "Releasing".

- **The nyamlen site (`D:\dev\nyamlen`) consumes this package and pins its version exactly.** Before
  calling a validation tightening or behaviour change consumer-free, grep the site's use of the API
  it touches, and name the site's flow in the consumer-impact review: an exact pin means a release
  cannot break the site, but the site's upgrade inherits every change.

- **Publish only through `release.yml`, never `npm publish` from a machine.** Provenance ties a
  version to the commit that built it, and the trusted publisher allows only `npm stage publish`:
  a version goes public when Andreas approves the `npm` environment and then `npm stage approve`s
  it with his passkey.
- **`ci.yml` is also a reusable workflow** (`workflow_call`): `release.yml` runs it on the tagged
  commit, because required checks are not enforced on `main`. Keep the trigger.
- **Every release adds a `CHANGELOG.md` entry** stating each change a consumer can see, a behaviour
  change that raises no error marked as silent. The changelog does not ship. A release with code
  changes groups its lines under `###` New, Changed (the silent changes go here), Performance,
  Documentation and Package metadata, leaving out empty ones; state a cost in absolute figures
  with what did not slow, not as a bare ratio.
- **The version bump, the CHANGELOG entry and the release commit are Andreas'.** Hand him the entry
  text in the reply; once `package.json` or `CHANGELOG.md` is changed in the working tree, commit
  nothing in the repository, and leave other edits there for his commit.
- **npmjs.com renders the README of the version holding `latest`**, so a README change reaches npm
  only in a release; GitHub shows it on push.
- **A `v*` tag cannot be moved or deleted** (tag ruleset): check the commit before pushing the tag.
- **Verify a publish with `npm view`, not the npmjs.com page**, which serves a cached copy for a
  while after a publish: it showed 1.0.1 as `latest` minutes after the registry served 1.0.2.
- **`package.json#description` and the GitHub About carry the same text; change both together.**
  They are the two places search shows the package, and they drift apart otherwise. npm shows the
  new text only after a release, GitHub at once. **Keep it to 255 characters**: the registry cuts
  the description there (1.0.4 published "… Zero d"), and GitHub's About allows 350. `test:pack`
  refuses a description over 255; 1.0.5 is the first release carrying a compliant one.

## Documents

- **Write for a developer new to the calendar**: the first sentence says what the thing is in plain
  words, the almanac checks lead, a figure below full agreement is followed at once by its evidence,
  two valid constants "differ", and a source's quotation is never replaced.
  [docs/decisions/2026-12-12-documentation-language.md](docs/decisions/2026-12-12-documentation-language.md).
- **A shipped page may name another calendar and state what it prints as a plain fact**, a
  consistent setting or a single occurrence, beside what the engine gives and its sourced reason; a
  bare count is no explanation. It never gives a verdict ("departs", "misses", "sides with",
  "error"): the package does not denigrate the calendars it is compared with. Shipped means the
  package's pages, `src/` docblocks and the nyamlen site; the evidence READMEs and
  `docs/sources/calendar-findings.md` hold the detail, and shipped pages link there.
  [docs/decisions/2026-12-20-other-calendars-in-shipped-pages.md](docs/decisions/2026-12-20-other-calendars-in-shipped-pages.md).
- **The README is a landing page**; new consumer prose goes in `docs/guide.md`.
  [docs/decisions/2026-08-23-readme-is-the-landing-page.md](docs/decisions/2026-08-23-readme-is-the-landing-page.md).
- **A document goes where its reader is**: a consumer document at the top of `docs/`, shipped or
  not; a contributor document in `docs/development/`; source and provenance records in
  `docs/sources/`. Decide by the reader its opening names, not by whether it ships. Every one gets
  a line in `docs/README.md`, which `test/docs-index.test.ts` enforces. **Moving one is costly after
  1.0.0**: every published tarball freezes the absolute URLs pointing at it.
- **Every shipped document has a contents list**: `README.md` and every `.md` in `package.json#files`.
  A `## Contents` near the top links every `##` and `###` heading after it, in order; a reader arriving from npm has no sidebar.
  `test/docs-contents.test.ts` holds each list against its headings, linked by GitHub's anchor, which it shares with `check:links`.
- **A path rewrite leaves history alone**: `git show <sha>:docs/x.md` names the path as it was at
  that commit, and rewriting it to the new path makes the command fail. `check:links` cannot see it.
- `package.json#files` ships `docs/guide.md`, `docs/why-trust-these-dates.md` and
  `docs/how-it-is-calculated.md`, so **their examples are contract**. Each has its own suite reading
  only its own document; a document joining `files` gets its suite in the same commit. A suite reads
  the document and never restates it.
- **A shipped sentence that quantifies — every tradition, both edges, any year — is asserted over
  every case it names**, not one: a test that tries only the case where it holds passes a false
  sentence. Check it against Bhutan, where the traditions diverge most.
- **"Never" and "does not depend on" are claims to sweep before writing**, in a reviewed or approved text
  too: the figure checks cannot see a sentence without a figure. "`a₂` never moves a month boundary" and
  "holy days do not depend on `a₂`" both read as obvious, and both were false.
- A shipped document's relative links must resolve in the tarball (`check-pack` enforces it); link
  repo-only files by absolute URL, and never link a shipped file by absolute URL. A docblock ships
  too, in the `.d.ts`: it names an unshipped file only by absolute URL (rule 19).
- **A year here is Tibetan unless it says otherwise**; state any measured window in both eras.
- **A shipped instruction is contract like an example** — print a runnable config and run it in a clean
  consumer; this repo's own tsconfig masks the defect.
- **A shipped document describes the package as it is, never how the repository got there.** Every
  version freezes it on npm, and no consumer saw the pre-1.0.0 API, so "the key was `config` until…"
  is noise to them; that history belongs in commit messages. For the same reason it states a
  condition ("exported once checked against an almanac"), not work in progress ("we are looking for
  a source").
- **Never say what "most Tibetans use"**: no source counts it (Andreas). Phugpa is "the most widespread
  version" (Janson). Where a sentence sets Tibet beside Bhutan, do not write "practitioners", which reads as
  ranking one country's users against the other's; both are attached to their own calendar (Andreas).
  "Practitioners" stays where no other country is in view.
- **Say which branch of the Drukpa Kagyu is meant**, northern (H.H. the Gyalwang Drukpa) or southern
  (Bhutan, H.H. the Je Khenpo), or name the app; never "the Drukpa calendar".
- **Compare a new source with every exported config, under both values of `a₂`, before calling it a
  separate system.** The Drukpa app was compared with Bhutan's alone and recorded as "a different calendar"
  for four months, while it gave Phugpa's days. Say what its dates match, not how it computes them.
- **Name a teacher with their title, always**, as a sign of respect (Andreas): H.H. the Dalai Lama, Je Tsongkhapa,
  Drukchen Pema Karpo. A title needs a source like any other fact; where none is found the name stays bare
  and the gap is recorded. Scholars cited as sources (Janson, Henning, Berzin) take none.

## Conventions

**No exported identifier names an institution.** A name states what a thing *is*; provenance goes in
the docblock and docs (the observance example was once exported as `GELUG`, though Kopan, also
Gelug, prints the opposite `doubledDay`). `EXAMPLE_OBSERVANCES` has `id: "example"`, asserted by
`test/public-api.test.ts`. This is distinct from `PHUGPA_A2_ROUNDED`/`BHUTAN_A2_ROUNDED`, which name a falsifiable
calendrical system Janson describes.
[docs/decisions/2026-09-03-no-institution-names-in-exports.md](docs/decisions/2026-09-03-no-institution-names-in-exports.md).

**The example config's rule ids are not API.** No constant exports them, because an export would
make renaming a rule in `EXAMPLE_OBSERVANCES` a breaking change; they are readable at runtime from
`EXAMPLE_OBSERVANCES.rules`, and a consumer that types them by hand holds them with a test against
that list (the nyamlen site does).

**A shipped name is keyed by language, and the key comes first**: `englishName`, `tibetanName`, and
where sourced `sanskritName` — never `name`, a language code or `meaning`. Three shapes are in use, set
out in the record's amendment; a label added to a `tibetanNames` block fails
`test/astrology/index.test.ts` until its Tibetan name is added.
**A shipped English name is printed word for word by a public-domain dictionary, or is a cited source's
own wording verbatim (with the printing's year where it varies), or is marked as authored.**
[docs/decisions/2026-09-13-names-keyed-by-language.md](docs/decisions/2026-09-13-names-keyed-by-language.md).

Technical identifiers are lowercase (`nyamlen`); the brand is capitalised (`Nyamlen`) — npm rejects
uppercase package names.

Markdown uses semantic line breaks; `.markdownlint.jsonc` disables the rules that fight it (`MD013`
above all). Do not re-wrap prose for a linter, and do not remove those exclusions. **Two guards were investigated and rejected — do not propose them again**: a
semantic-line-break check (fires thousands of times; no document is clean enough to ratchet from) and
a path-liveness check over this file (it drifts in counts and rule descriptions, not paths).

**A formatting-only sweep is its own commit, changes no word, and goes in `.git-blame-ignore-revs`
in the next commit**; otherwise it takes over blame for every line it touches. Prove "no word
changed" mechanically — the README's line-break sweep compared markdown-it's rendered HTML before
and after — not by reading the diff. Only the README has been swept; the other documents are still
hard-wrapped.

**A docblock is written for the caller; reasoning goes in a `//` comment.** `tsc` ships `/** */` and
drops `//`. Move proofs and traps to `//`, never delete them; dates go in commit messages.
[docs/decisions/2026-11-15-docblocks-are-for-callers.md](docs/decisions/2026-11-15-docblocks-are-for-callers.md).
**Insert a new declaration above its neighbour's docblock, never between a docblock and its
declaration**: the docblock then documents the wrong export in the shipped `.d.ts`, and no check
catches it. Read the emitted `.d.ts` when in doubt.

**A type test is an `@ts-expect-error` on the line before the call**, so typecheck fails if the error
disappears; no continuation line of its comment may itself begin with `@ts-expect-error`, which `tsc`
reads as a second, unused directive.

**Test files must not export**; shared helpers go in `test/support/`. Importing a test file re-runs
its tests inside the importer.

**In a sweep over thousands of rows, collect violations and assert once** —
`expect(bad).toEqual([])`. Per-row `expect` with a `Temporal`-built message kills the worker.

`biome.json` raises `lineWidth` to 250 for `test/fixtures/fpmt-observances.ts` so its rows stay one per
line. Measure with Biome (a tab counts as `indentWidth`), raise it when a field is added, never remove it.

**A review that parks a finding records it in the roadmap's "Small findings parked by the pre-1.0.0
reviews" item, marked Fix or Accepted with the reason — never in a private ledger or an undecided
list.** A finding with no recorded decision is one nobody will ever close. Limits of throwaway plan
tooling that never ships are not tracked.

**Decision records** document a constraint a contributor would otherwise violate, not deliberation.
Format: `YYYY-MM-DD-slug.md`, front matter with only `date` and `status`
(`accepted`/`superseded`/`deprecated`), one H1, then a bold `**Decision:**` line. No `title` in front
matter. **When a decision changes, rewrite the whole section stating it**, then grep the record for
every figure and name the change touched.
