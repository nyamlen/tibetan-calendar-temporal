---
date: 2026-12-20
status: accepted
---

# Other calendars in shipped pages

**Decision:** A shipped page may name another calendar and state what it prints, a consistent setting or a single occurrence, as a plain fact beside what the engine gives and why; it never gives a verdict on the other calendar.

Four points:

1. **What a calendar prints may be named as a fact**: a consistent setting ("Lotsawa House prints Losar in both months of a doubled first month") or a single occurrence ("Rabten Choeling prints Losar 2084 on 7 March").
2. **Each such fact stands beside what the engine gives and the engine's sourced reason**, so that a reader sees why the dates differ.
   A count with no facts behind it ("apart from six single occurrences") is not an explanation.
3. **No verdict on another calendar**: no "departs", "misses", "leaves blank", "sides with" or "error".
   A fact is worded neutrally, and with care.
   One sentence is kept by decision (Andreas, 2026-12-21): the page calls four of FPMT's printed yoga codes "almost certainly misprints", beside the evidence for it.
   It is about four codes, not the calendar.
4. **Where the engine has a setting instead of a rule**, the page says what the setting does and that the caller chooses it.

"Shipped pages" are the pages the package ships, the `/** */` docblocks of `src/` included (they ship in the `.d.ts`), and the nyamlen site, which consumes the package.
The evidence READMEs under `scripts/evidence/` and [docs/sources/calendar-findings.md](../sources/calendar-findings.md) hold the detail, every date and its recording, and shipped pages link to them by absolute URL.

A behaviour is a **setting** when it holds on every occurrence of its kind in the calendar's window, apart from single occurrences that are listed; anything else is a single occurrence.
The distinction decides where a fact goes, not whether it may be stated: a setting places the calendar in a group of a computed table, which the engine can reproduce; a single occurrence is stated beside that table.
A setting is named only for the kind of case the calendar's window shows at least once; where its window holds no such case, the calendar is listed apart, never placed by a default.

An example, for Losar 2084 (Tibetan 2211), whose first month has no day 1: "Rabten Choeling prints Losar on 7 March, day 1 of the second of the two months numbered 1; the engine puts the new year on 7 February, the day after the old year ends, as Janson defines it", with a link to the evidence.

The reason is the reader's confidence and the other calendars' standing.
A stated fact lets a reader compare with their own centre's calendar, and the engine's sourced reason tells them why the engine gives its date; a verdict tells them only that someone disagrees, and the package does not denigrate the calendars it is compared with.
