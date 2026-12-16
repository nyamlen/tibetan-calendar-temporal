---
date: 2026-12-12
status: accepted
---

# Documentation is written for a reader new to the calendar

**Decision:** Every shipped document, every public doc comment, and every contributor section another project cites is written for a developer who may know nothing about the Tibetan calendar.
Its first sentence says what the thing is in plain words; the strongest evidence comes first; and a figure of less than full agreement is followed at once by what the evidence shows about it.

The rule comes from the nyamlen site, which rewrote every explanation it shows in plain English under its own record of 2026-12-07 and asked the engine to do the same.
Andreas decided this record's scope: the shipped documents and doc comments, plus any section the site cites.
Other contributor documents adopt it when next edited; there is no sweep.

## The rules

1. **The reader is a developer weighing the package**, who may know nothing of the calendar; a dharma centre's calendar keeper checking whether the dates can be relied on reads it too.
   `docs/why-trust-these-dates.md` and `docs/how-it-is-calculated.md` promise to assume no programming knowledge, and keep that promise.
2. **The first sentence says what the thing is**, in plain words, before mechanism, symbol or source; the programmer's detail follows.
   This holds for doc comments, where a third-person verb phrase (the [docblocks record](2026-11-15-docblocks-are-for-callers.md)'s rule 2) satisfies it when its words are plain: "Returns the Tibetan date of a Western date", not a sentence about the inverse problem.
3. **No Wylie, formula or bare Sanskrit as the explanation.**
   A term the text cannot avoid is explained where it first appears, as `docs/how-it-is-calculated.md` gives `a₂` as how far the moon advances, in one lunar day, through its cycle of speeding up and slowing down, before using the symbol.
   The names rules still govern how a term is written: IAST, Devanāgarī, Tibetan script and phonetics.
4. **Lead with the strength.**
   The dates are checked against calendars drawn from the almanacs published by the traditional calendar authorities, which do not come from Janson's paper, and against independent implementations; a trust account says so before it says anything else.
   Say what each source is by its lineage, never how its authority computes: nothing on record says how they do.
   FPMT is not a calendar authority: its monthly calendars are prepared from the Men-Tsee-Khang almanac, and the Royal Government of Bhutan's calendar is checked on chosen days, not day by day.
5. **A figure below full agreement is followed at once, in the same paragraph, by what the evidence shows about it**, so a reader never has to leave the page to learn which side a difference is on.
   Say a source is wrong only where the evidence shows it; where no cause is shown, say what was tested and what the independent sources do.
   Every rule names its source: Lama Zopa Rinpoche for the fire puja, Geshe Gyaltsen's explanation in Ven. Thubten Chöying's notes, with Rabten Choeling's schedule, for sojong, Janson for the arithmetic, Henning for the lunar mansions' elements.
6. **Two valid constants differ; they do not disagree.**
   `PHUGPA_A2_ROUNDED` and `PHUGPA_A2_EXACT` are two values of one constant, both defensible, so "disagree" misdescribes them as one being wrong.
   "A disagreement is a bug in one of the two" stays where it is literally true: wherever the README, the guide or a doc comment describes the falsifiable claims of the calculation.
7. **A quotation of a source is never replaced.**
   Janson, Henning, FPMT, a dictionary: their words are the evidence, and Andreas ruled that "quotes from Henning or Svante-Jensen are even stronger than anything we say, so they must not be replaced!"
   Plain words may be added around a quotation; the quotation stays verbatim.
   No repository check holds this.
8. **A document states what is true now.**
   A date stays where it qualifies a fact that can go stale: a measurement over data that grows, a reading of a third party's page, an open question.
   A date that only narrates a change of mind goes, with the superseded verdict, and the commit message keeps the history; a sojong section that recorded each reversal with its date is stated by its current rule instead.
   A dead end recorded so nobody walks it again stays, stated as a finding rather than a story.
9. **What this record does not change:** the windows rule (only `docs/why-trust-these-dates.md` and `docs/development/testing.md` quote a validation window), "a shipped document describes the package as it is", the names rules, and the [docblocks record](2026-11-15-docblocks-are-for-callers.md).
