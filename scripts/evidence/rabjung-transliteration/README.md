# Evidence: why no Latin form of the Tibetan-side rabjung list ships

Written 2026-12-05 for [docs/decisions/2026-12-05-rabjung-ships-both-sanskrit-lists.md](../../../docs/decisions/2026-12-05-rabjung-ships-both-sanskrit-lists.md), which cites it.

`Rabjung.samvatsaraNames.asWrittenInTibet` carries the Sanskrit name as Csoma de Kőrös prints it in Tibetan script (§233), and nothing in Latin letters.
These scripts measured whether a Latin form could be derived from that script, and whether the two English fields agree.
They read the committed fixture, so they need no network.
Their output is not committed: run them to see it.

## What is here

- `translit.mjs` transliterates each `csomaTibetan` letter for letter under Sanskrit reading rules and compares the result with Csoma's own Latin (§232) and with the Indic IAST.
  It writes a Markdown table to standard output and a count to standard error.
- `stats.mjs` reads that table back from `out.md` in the current directory and counts the rows whose transliteration is correct IAST.
- `glosses.mjs` prints the Tibetan name's authored English beside the gloss of the Indic name the fixture carries.

## How to run them

From a scratch directory outside the repository, with `REPO` the repository's path:

```sh
node "$REPO/scripts/evidence/rabjung-transliteration/translit.mjs" "$REPO/test/fixtures/rabjung-names.ts" > out.md
node "$REPO/scripts/evidence/rabjung-transliteration/stats.mjs"
node "$REPO/scripts/evidence/rabjung-transliteration/glosses.mjs" "$REPO/test/fixtures/rabjung-names.ts" "$REPO/scripts/rabjung-names.data.json"
```

## What they showed

- The transliteration matches Csoma's first Latin name at 48 of the 60 positions and his second at 1.
- Only 8 of the 60 come out as correct IAST, and still only 13 if every བ is read as *v*: the script does not distinguish *b* from *v*, marks no vowel length, has no *ṛ* and drops voicing.
  So no Latin form can be derived correctly, and none ships.
- The two English fields differ even where the two Sanskrit names agree, at 13, 29, 46 and 52, so `sanskritNamesDiffer` compares names and cannot promise that the glosses match.
