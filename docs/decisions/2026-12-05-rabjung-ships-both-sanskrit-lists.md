---
date: 2026-12-05
status: accepted
---

# `Rabjung` ships the Tibetan name's English and both Sanskrit lists

**Decision:** `Rabjung` carries `englishName`, the authored English of the Tibetan name, before `tibetanName`, and `samvatsaraNames: SamvatsaraNames` after it.
`SamvatsaraNames` is `{ indic: { englishName, sanskritName }, asWrittenInTibet: { sanskritInTibetanScript }, sanskritNamesDiffer }`, with `sanskritNamesDiffer` `true` at positions 16, 17, 18, 20 and 34 only.
The result of `rabjungFor` is frozen.
This supersedes [2026-08-25-rabjung-ships-the-tibetan-name-only.md](2026-08-25-rabjung-ships-the-tibetan-name-only.md) and amends [2026-09-13-names-keyed-by-language.md](2026-09-13-names-keyed-by-language.md).

## Why it changed

The 2026-08-25 record named "a stated consumer need" as the trigger for revisiting it.
That need is Andreas' decision of 2026-12-05, for the nyamlen almanac, which shows a year's Sanskrit name.

The rule that record followed stands: a published type must not mislead a consumer who has not read a document.
It is now kept by labelling rather than by absence.
No field claims to be the Sanskrit of the Tibetan name: each Sanskrit name is keyed by the list it comes from, `sanskritNamesDiffer` says where the two lists name different things, and the English to show as the year's meaning is `Rabjung.englishName`, which glosses the Tibetan.

## What each part promises

- **`englishName`** is the English of the Tibetan name, what a front end shows as the year's meaning.
  It is authored.
  What is checked is that the Tibetan word glossed is the year's: a Tibetan dictionary headword whose entry names that position, the gate described in [names/rabjung-sourcing.md](../names/rabjung-sourcing.md#tier-a-the-authored-english-is-now-gated-on-facts).
- **`indic`** is the Indic saṃvatsara list's name, attested in Monier-Williams and corroborated by Sewell.
  Its `englishName` glosses that Sanskrit word: Monier-Williams' wording, verbatim, except at 31 and 57, where it is composed from his entries for the word's parts.
  It may differ from `Rabjung.englishName` at any position.
- **`asWrittenInTibet.sanskritInTibetanScript`** is the list the Tibetan names translate, as Csoma de Kőrös prints it (§233): Sanskrit written in Tibetan letters, not a Tibetan word.
  **No Latin form ships.**
  Csoma's own Latin attaches added Indian names and disagrees with his script at 33, 35, 52 and 57, and a transliteration derived from the script gives correct IAST at only 8 of the 60 rows, because the script does not mark *b* against *v*, vowel length or *ṛ*, and drops voicing.
  The harness that measured it is [scripts/evidence/rabjung-transliteration/](../../scripts/evidence/rabjung-transliteration/README.md).
- **`sanskritNamesDiffer`** compares the two names, not their glosses, and is `true` at the five positions [names/rabjung.md](../names/rabjung.md) marks **different-name**.
  It is not widened to 29 and 52, where the names agree and the Tibetan translates the reading the Indic list did not take (Andreas, 2026-12-05).

**At 20 and 50 the Indic list prints two readings, and one ships.**
At 50 it is अनल *Anala*, fire, which the Tibetan *me* translates.
At 20 it is व्यय *Vyaya*, the reading Monier-Williams gives as "the 20th (or 54th) year of Jupiter's cycle", not the अव्यय the cell prints first, which he does not give as a year; this is the rule Andreas set, though व्यय's senses gloss decay rather than the Tibetan *mi zad*, inexhaustible.
Both choices are entries in the generator's `PREFERRED_ALTERNATIVE`, never corrections, and [names/rabjung.md](../names/rabjung.md) still prints each cell as the source gives it.

## Two English names on one object

The names record argues against a second English value because a second can disagree with the first, forcing someone to decide which is authoritative.
Here they disagree by design: at 34, *künden* is "All-possessing", and the Indic Śārvarī is "belonging to night, nocturnal".
The exemption holds because the two describe different words, each keyed under the name it glosses, and the docblocks say which is authoritative for what: `Rabjung.englishName` is the year's meaning, and `indic.englishName` is shown only beside the Indic Sanskrit.

## The exception to the names record

The 2026-09-15 amendment of [2026-09-13-names-keyed-by-language.md](2026-09-13-names-keyed-by-language.md) ships a value with an English name in no source **without** `englishName` when an identifier already keys it, and `Rabjung.year` keys the position.
The rabjung is the exception (Andreas, 2026-12-05): without `Rabjung.englishName`, the only English shipped would be `indic.englishName`, which reads as the Tibetan name's meaning and at 34 would say "belonging to night" beside *künden*.
The lunar mansions have no second list whose English could be mistaken for theirs, so the exception does not extend to them, and `LunarMansion` keeps shipping no English name.

`SamvatsaraNames` is a fourth shape beside the record's three: one nested object per reception of a single list, each carrying what that reception has, and a flag relating them.

## What a contributor would otherwise do

- **Patch a name in `src/rabjung-names.ts`.** The rows are written from `test/fixtures/rabjung-names.ts`, which `scripts/verify-rabjung-names.mjs` generates, and `test/rabjung-names.test.ts` holds every field to it; change the generator or its data and re-run it.
- **Add a Latin form of the Tibetan-side list.** None can be derived correctly; see the evidence above.
- **Widen `sanskritNamesDiffer` to positions where only the glosses differ.** It compares names.
- **Drop `Rabjung.englishName` as an authored name the names record forbids.** This record is the exception, with its reason.
- **Unfreeze the result.** Every other object this package returns is frozen, and Andreas decided on 2026-12-05 that a `Rabjung` is too, in 1.1.0; the name objects inside it are shared table rows and are frozen in any case.
