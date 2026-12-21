# Observances

What a Tibetan Buddhist calendar marks on a day **as a practice day** — the great occasions, vow renewal, the monthly pujas and offerings, anniversaries — and how a calendar decides which days those are.

Written for someone building a practice calendar: the reader who has a date already and needs to know what is kept on it, and by whom.

**Status: built (2026-11-14).**
The `tibetan-calendar-temporal/observances` subpath ships the model this document describes, on the branch that becomes 1.0.0; its open points are listed at the end.
Like [astrology.md](astrology.md), it explains the *system* and deliberately states **no API examples**: signatures belong in the README and [guide.md](guide.md), which ship and have their values asserted.
What FPMT's own calendar prints, practice by practice, is in [fpmt-calendar.md](sources/fpmt-calendar.md).

**Repo-only.** Not in `package.json#files`, so its relative links need not resolve inside the tarball.

## What an observance is

A calendar prints two different kinds of fact about a day.
Its **date** is arithmetic: the same for everyone who uses the tradition, and checkable.
Its **observances** are a convention: which practices fall on the day, according to one institution or teacher.
Two centres of the same lineage can print different days for the same occasion — Kopan Monastery and FPMT, both Gelug, put the 2024 Chokhor Düchen on opposite halves of a doubled day — and both are right by their own convention.

So the package computes dates and **resolves** observances: a configuration states the conventions, and the engine finds the days they name.
It never chooses one institution's answer, and nothing it exports is named after one ([the decision record](decisions/2026-09-03-no-institution-names-in-exports.md)).
**Every question about observances names its configuration; there is no default** (decided 2026-11-11), so every answer says whose convention it follows.

A configuration is plain data, storable as JSON.
A centre either writes a complete one — its practices, and the three conventions for doubled days, skipped days and leap months that apply to all of them — or writes only its **differences** from another: practices removed, replaced or added, and any convention it keeps differently.
Kopan's difference from a configuration following FPMT is a single convention, the first half of a doubled day instead of the second.
A difference that names a practice the other configuration does not have is refused rather than ignored.
A difference can also rename a level or give it a Tibetan name without changing its id, so a front end's grouping by id keeps working.

## How a calendar fixes a practice day

Every practice day found in the calendars examined so far is fixed in one of six ways.

- **A day of every month.** Medicine Buddha on the 8th, tsok on the 10th and 25th.
  When the day number is doubled or skipped, the convention says which calendar day keeps it.
- **A date each year.** The four great occasions (དུས་ཆེན *düchen*) and anniversaries on a Tibetan date, such as Lama Tsongkhapa's on the 25th of the 10th month.
  When the month is doubled by a leap month, the convention says which month keeps it.
- **A span within a year.** Saga Dawa, the whole 4th month; the Miracle days, the 1st to the 15th of the 1st month.
- **A counted schedule.** Vow renewal (*poṣadha* पोषध; གསོ་སྦྱོང *sojong*) is not a date number: it is counted in alternating fortnights of fourteen and fifteen days from an anchor each year, so it does not follow any one date number.
  The counted reading reproduces Rabten Choeling's published schedule; its anchor and Losar rule are inferred from that schedule, not sourced.
- **A test applied to each day.** Whether a day suits a fire offering (*homa* होम; སྦྱིན་སྲེག *jinsek*) is decided by the day's date number and weekday together.
  The rule is Lama Zopa Rinpoche's advice as published by FPMT; [fpmt-calendar.md](sources/fpmt-calendar.md) and the design notes record how closely FPMT's printed days follow it.
- **A Western date.** Birthdays and passings of living or recent teachers, which communities keep by the Western calendar — H.H. the Dalai Lama's birthday on 6 July.
  Such an anniversary begins in a stated year: a passing anniversary must not appear in the years before the passing.
  The shipped example carries none, because a living teacher's birthday changes when they pass; the guide shows one as a worked example.

### Where the calendars put a holy day

| Calendar | Doubled day | Skipped day | Which doubled month is labelled leap | Yearly days in a doubled month | Monthly days in a doubled month |
|---|---|---|---|---|---|
| **FPMT** | yearly days: usually the second; days 8, 15 and 25: both; the new moon: the second | yearly days: the day before; day 15: the day before; day 30: the day after; days 25 and 29: not printed | the first | the first | both |
| **christian-steinert** | the second | the day before; a skipped 30's new moon not printed | the second, called "repeated" | the first | both |
| **Lotsawa House** | the first | the day after, marked "(carried over)"; a skipped 30's new moon and Shakyamuni Buddha Day not printed | not stated: it marks both "(+)" | Losar in both | both |
| **Rabten Choeling's website** | the first | the day after; the new moon the day before | the second, called "leap" | the first | both |
| **Drukpa Lunar Calendar app** | the first | the day before | the second, with a plus sign | the first | both |

**On a day whose number is neither doubled nor skipped, and which every calendar numbers alike, the calendars that mark a holy day mark the same day.**
They differ where a day is doubled or skipped, because each follows its own rule there, and in a year with a doubled first month, where Lotsawa House prints Losar in both.
The dates of FPMT, christian-steinert and Lotsawa House follow `PHUGPA_A2_ROUNDED`, and those of Rabten Choeling and the app `PHUGPA_A2_EXACT`.
The counts behind every cell, and on how many dates each calendar follows its value of `a₂`, are in the [evidence for the table](../scripts/evidence/holy-day-agreement/README.md#where-each-calendar-puts-a-holy-day).
Those two configs give the same day number on every day from 20 November 2025 to 5 November 2045 CE (Tibetan 2152–2172), and before that they last differed on 19 November 2025.
So in those years a holy day that falls on different days in two of these calendars almost always does so because their conventions for doubled and skipped dates differ, not because of `a₂`.
In 2024, day 4 of month 6, the date of Chökhor Düchen, was doubled, falling on both 9 and 10 July: Rabten Choeling's calendar and the app keep Chökhor Düchen on the first, 9 July, and FPMT and christian-steinert on the second, 10 July; Lotsawa House prints no Düchen days.

Sojong is counted and follows none of these rows, and Rabten Choeling's calendar marks a new moon on the day before when day 30 is skipped.
FPMT states its rule for yearly days, and christian-steinert's event descriptions state its rule for a skipped day; the other cells are read from the dates each calendar prints.
Rabten Choeling's holy days are held by a test under the conventions in its row, with four known exceptions ([window and exceptions](development/testing.md#rabten-choelings-holy-days), [evidence](../scripts/evidence/rabten-holy-days/README.md)).
The app's rest on thirty-five months, among them every month from 2023 to 2030 CE in which a holy day falls on a doubled or skipped date or in a doubled month.
The holy days of christian-steinert and Lotsawa House are checked by tests too ([windows](development/testing.md#christian-steinerts-and-lotsawa-houses-holy-days)), as are the app's ([window](development/testing.md#the-drukpa-lunar-calendar-app)), and how often each calendar agrees with the engine and with the others, by kind of date, is in the [evidence for the table](../scripts/evidence/holy-day-agreement/README.md).

## Who a practice is for

Not every practice day is for everyone.
A great occasion is for anyone; a Medicine Buddha or Tārā puja asks no initiation; a tsok is a commitment of those who hold a Highest Yoga Tantra empowerment (*anuttarayogatantra* अनुत्तरयोगतन्त्र; རྣལ་འབྱོར་བླ་ན་མེད་པའི་རྒྱུད *naljor lana mepé gyü*).
A calendar for a mixed audience has to show all of them, and an app can do better: show each person what they keep, and let them hide what they do not.

### Levels group the practices; each person chooses within them

Each practice in a configuration may carry a **level** saying who it is for, and the levels are **declared by the configuration**, not fixed in the engine (decided 2026-11-10).
A front end groups practices by level and gives each one a switch, so a person can hide a single practice or a whole level.
That combines Ven. Thubten Chöying's suggestion of 2026-09-30 — display everything, and let each person switch off what they do not want to see — with a grouping that keeps the list manageable.

Why the configuration declares them:

- **Who may keep a practice is a claim about initiation, and it differs between traditions and institutions.** A scale built into the engine would make one community's division true for every user of the package, which is the overclaim the no-institution-names rule exists to prevent.
- **Three levels may not be enough.** Where a practice needing a lower-tantra empowerment or a permission (*anujñā* अनुज्ञा; རྗེས་གནང *jenang*) belongs is unanswered, and a declared scale can add a level without a release.
- **A level's names and order come from the data**, so a front end gets its group headings, in English and Tibetan, without a lookup table of its own.

The cost is one block in each configuration listing its levels, checked when the configuration is first used, and a rule that a practice may only name a level its configuration declares.
Both are optional (decided 2026-11-10): a configuration may declare no levels, and a practice may carry none, in which case a front end shows it ungrouped and it still has its own switch.

### There is no separate "kind" of observance

An earlier model also gave every practice a *kind* — great occasion, vow renewal, offering, puja, anniversary.
It is **dropped** (decided 2026-11-10).
Kind and level are different questions — what a practice is, and who it is for — and kind does not predict level: a puja can be open or require an empowerment, and so can a day labelled with an offering.
Nothing the engine computes depended on it, and the grouping a calendar's reader needs is the level.
The one job it did, picking out the four great occasions, is done by **labels** instead (decided 2026-11-10): a practice may carry any number of free labels, which the engine never acts on, and the four great occasions carry one saying so.
The same labels mark a tsok day and a practice that comes from a restricted one.
Every practice in the shipped example carries at least one (decided 2026-11-18), so a calendar that lets its reader choose by label reaches all of them: `merit-multiplying` marks the four great occasions and the month of Saga Dawa, and `practice` marks every practice at the two practitioner levels.
The labels are Andreas' assignments, authored and unsourced: no publisher found groups its days by these words.
The labels are a **list**, each label its own entry — never one string divided by commas or semicolons — so a label may contain either character, and a single string given in place of a list is refused rather than read as one label.
A configuration declares its labels in one list, `tags`, as it declares its levels (decided 2026-12-05), and a practice carrying a label its configuration does not declare is refused; the shipped example declares its six in the order its practices first use them, so a calendar can offer them as filters without gathering them from the practices.
A layer adds labels with `addTags`, where one already declared is no change, so a layer adding practices may pass all their labels at once, and removes them with `removeTags`.

### Where a level can be sourced: the practice text, not the day

**A level belongs to a practice text, not to a deity or a calendar day.**
One deity can have an open practice and a restricted one: a practice in which the deity is visualised in front of oneself (front-generation) is generally open, while one in which oneself is generated as the deity (self-generation) requires an empowerment (*abhiṣeka* अभिषेक; དབང *wang*).
Publishers state this per text.
FPMT's Foundation Store prints a requirement in the description of many of its texts, and where it does, that statement is the citable source for a level (read 2026-11-10):

| Text, as FPMT's store lists it | Requirement printed |
|---|---|
| *Medicine Buddha: The Wish-Granting Sovereign*, the Fifth Dalai Lama's extensive rite (Sinhalese edition's listing) | "Anyone with faith can perform this practice." |
| *Medicine Buddha Long Retreat Sadhana* | "restricted to only those with the appropriate tantric empowerment" |
| *A Short Practice of Green Tara* | a Kriya Tantra empowerment for self-generation; "one can do this practice without such an empowerment as long as one does not generate oneself as the deity" |
| *The Beacon of the Blazing Wisdom Light: Cittamani Tara Fire Puja* | "restricted to only those with the appropriate tantric empowerment" |
| *Praises to the Twenty-One Taras* | none found in its own description; FPMT includes "three versions of Praises to the Twenty-One Taras" in *A Short Practice of Green Tara*, above |

Two limits follow.
A calendar label rarely names its text — FPMT's "Medicine Buddha" and "Tara puja" days do not — so a level cited from a text is sourced only if the configuration says which text it means.
And a missing notice is not a statement that a text is open.

Sources outside FPMT state the same distinction.
Study Buddhism's glossary (the Berzin Archives) defines a fire offering as "A tantric ritual, performed mostly upon completion of a mantra-recitation retreat of a Buddha-figure for which one has received an empowerment".
Andreas adds two observations of practice, unsourced: the Praises to the Twenty-One Taras are recited by non-initiates in several traditions, and many centres now let non-initiates take part in a fire offering although the practice itself is restricted.

### The levels in the shipped example

The package ships one configuration as an **example** of how to populate one, not as any institution's calendar.
It is named neutrally, as an example practice calendar, and claims no lineage (decided 2026-11-11).
Its conventions for doubled days and leap months are FPMT's — the second half of a doubled day, and the leap month rather than the regular one — and Kopan's opposite answer for doubled days is the reason a centre may need to differ.
Its three levels are named **by requirement** (decided 2026-11-11): **For everyone**; **Practitioners, no empowerment needed**; and **Practitioners, empowerment required**.
The names say what a plain "universal, open, initiated" hides — that the second and third apply to practitioners only.
They are English only. No traditional three-level scheme fits: the nearest traditional division, Sūtra and Secret Mantra (*sūtra* सूत्र; མདོ *do*; *guhyamantra* गुह्यमन्त्र; གསང་སྔགས *sangngak*), would mislabel the practices that are tantric in origin but done without empowerment by visualising the deity in front, so a Tibetan heading would have to be composed, and a composed name is not shipped unmarked.
Whether centres use established Tibetan headings for these groups is a question for a teacher.

| Practice | Level | Labels | Basis for the level |
|---|---|---|---|
| The four great occasions | For everyone | `duchen`, `merit-multiplying` | authored |
| Seven lineage anniversaries — Jetsün Milarepa, Guru Rinpoche, Je Gampopa, Sixteenth Karmapa, Lama Tsong Khapa, Sakya Pandita, Dudjom Rinpoche | For everyone | `anniversary` | authored (the names are FPMT's labels, with the title added to Jetsün Milarepa and Je Gampopa; the label does not say whether a day is a birth or a passing, and FPMT does not either) |
| Saga Dawa, the 4th month | For everyone | `merit-multiplying` | authored |
| Vow renewal, counted | No empowerment needed | `practice` | authored |
| Medicine Buddha puja, 8th and 15th | No empowerment needed | `practice` | cited: the example means *Medicine Buddha: The Wish-Granting Sovereign*, whose FPMT listing says "Anyone with faith can perform this practice" |
| Tārā puja, 8th | No empowerment needed | `practice` | cited: the example means the *Praises to the Twenty-One Taras* as included in *A Short Practice of Green Tara*, open without empowerment as long as one does not generate oneself as the deity |
| Fire offering | No empowerment needed | `from-restricted-practice`, `practice` | authored (decided 2026-11-10): the practice is restricted — both FPMT manuals found, and Study Buddhism's definition — while many centres let non-initiates take part (Andreas' observation) |
| Heruka Day, 10th | No empowerment needed | `tsok`, `practice` | authored: anyone may mark the day; the tsok within it is a commitment for Highest Yoga Tantra initiates, which FPMT's "Dates Explained" states |
| Ḍākinī Day, 25th | No empowerment needed | `tsok`, `practice` | as Heruka Day |
| Dharma Protector Day, 29th | Empowerment required | `tsok`, `practice` | authored: see the next section |

The two texts are what the **example** means (decided 2026-11-11), not what any centre is known to perform on those days: centres' own pages name *The Wish-Fulfilling Jewel* by Panchen Losang Chökyi Gyaltsen as their Medicine Buddha puja, for which no requirement was found, and the Medicine Buddha notice quoted is from the Sinhalese edition's listing, the English one not checked.

**Tibetan names** ship only for the fourteen rules whose names are attested — the four great occasions, Saga Dawa, vow renewal, the fire offering and the seven persons of the anniversaries — and are checked by the name verifier before release, as [observance-sourcing.md](names/observance-sourcing.md) records (a name that fails a check ships English only; the four Rigpa Wiki passages the düchens' checks rest on were read in a browser and supplied by Andreas, and are held as data, not fetched by the verifier); every other practice in the example is named in English only.

### The basis of each English name in the example

A shipped English name is **cited** when it is a published source's own wording, verbatim, and **authored** otherwise.
A name composed here from a dedication a source states is authored: the source stands behind the dedication, not behind the words.
The level's basis, above, is a separate question from the name's, and so is the name of a level or of the configuration, which is listed last.

FPMT does not print every label identically from year to year, and a shipped name is **one printing exactly**, measured from `test/fixtures/fpmt-observances.ts` (2022-2026): the descent düchen prints "Lord Buddha's Descent from God Realm of 33" in 2022 to 2025 and "Lord Buddha's descent from God Realm of Thirty Three" in 2026, and the birth düchen prints "enlightenment" in 2022 to 2025 and "Enlightenment" in 2026.
The shipped descent name is 2026's, and the shipped birth name is the lower-case printing of 2022 to 2025.
The other seven cited names print identically in every year the fixture holds them.
FPMT prints "Milarepa" and "Gampopa" without a title, and the example adds one.

| Rule or group | English name | Basis |
|---|---|---|
| The descent düchen | "Lord Buddha's descent from God Realm of Thirty Three" | cited: FPMT's 2026 printing, verbatim; 2022 to 2025 print "Descent" and "of 33" |
| The birth düchen | "Lord Buddha's birth, enlightenment and parinirvana" | cited: FPMT's printing for 2022 to 2025, verbatim; 2026 prints "Enlightenment" |
| The other two düchens | "Day of Miracles", "Lord Buddha's first teaching" | cited: FPMT's labels, verbatim, in every year |
| Two of the seven anniversaries | "Jetsün Milarepa", "Je Gampopa" | authored: FPMT's labels "Milarepa" and "Gampopa" with the teacher's title added, as a sign of respect; [observance-sourcing.md](names/observance-sourcing.md) gives the sources of the titles |
| The other five anniversaries | "Guru Rinpoche", "Sixteenth Karmapa", "Lama Tsong Khapa", "Sakya Pandita", "Dudjom Rinpoche" | cited: FPMT's labels, verbatim, in every year the fixture holds them |
| Heruka Day | "Heruka Day" | authored, composed from the dedication Philippe Cornu's *Tibetan Astrology*, summarising Dudjom Rinpoche, gives the 10th: "the 10th day of the month is sacred to Heruka"; the words "Heruka Day" are not his |
| Ḍākinī Day | "Ḍākinī Day" | authored, composed from Cornu's "25th day: Day of the dakinis"; the spelling and the word order are not his |
| Dharma Protector Day | "Dharma Protector Day" | authored, composed from Cornu's "29th day: Day of the Dharmapalas, protectors of the Dharma"; the words are not his |
| Saga Dawa, vow renewal, the fire offering, the Medicine Buddha and Tārā pujas | "Saga Dawa, Lord Buddha's month", "Sojong (vow renewal)", "Fire puja", "Medicine Buddha puja", "Tara puja" | authored; FPMT also prints "Fire puja", "Tara puja" and "Sojong" as labels, which the example does not claim to quote |
| The three levels | "For everyone", "Practitioners, no empowerment needed", "Practitioners, empowerment required" | authored: named by requirement, English only |
| The configuration | "Example practice calendar" | authored |

The example's docblock says the same, and `src/observances/example-observances.ts` is what the table describes.

**Where the example's names differ from FPMT's.**
FPMT's Vajrayogini page calls both the 10th and the 25th "dakini days", while the example names the 10th "Heruka Day" and the 25th "Ḍākinī Day".
The day numbers agree and only the naming differs; the two names are kept by decision, and no FPMT page fetched uses the name "Heruka Day".
[fpmt-calendar.md](sources/fpmt-calendar.md#fpmts-prose-guidance-against-the-nineteen-rules) records the page and the read.

Left out of the example: Lama Thubten Yeshe's anniversary, which belongs to FPMT as its founder and is kept in the test suite's FPMT configuration with the rest of FPMT's own set; Western-dated birthdays; Precepts and Naga puja, whose rules are not known; and eclipses, which are a front end's to date.

A configuration carries **no source field** (decided 2026-11-10): a centre is the authority on its own practice days, and none of this provenance is for the person reading the calendar.
So the basis column lives here, beside the example, and the fire offering's note travels as a label on the practice, which a front end can turn into a sentence.

**Cited** means a published statement of the requirement exists and is quoted.
**Authored** means assigned by judgement, by Andreas and this project, with no such statement found.
An authored level is not arbitrary — each has a reason — but a reader cannot check it, which is why every level says which kind it is, and why a cited one is preferred wherever a publisher states the requirement.

## Tsok, the protector puja, and what a calendar label means

FPMT's calendars label every 10th and 25th "Tsog" and every 29th "Protector puja", and never say which practice is meant ([the counts](sources/fpmt-calendar.md#the-labels-mark-a-date-not-a-practice)).
The labels name a **date that several practices share**, not a practice.

What follows is practice knowledge stated by Andreas on 2026-11-10; no published source in this repository confirms it, and it is recorded so the example's choices can be checked against it.

- A tsok (*gaṇacakra* गणचक्र; ཚོགས *tsok*) is always offered within a sādhana (*sādhana* साधन; སྒྲུབ་ཐབས *druptap*), never on its own.
  So "tsok on the 10th" means a whole practice that includes a tsok, such as Guru Puja (*Lama Chöpa*) or Yamāntaka.
- Not every puja includes a tsok.
  The higher tantric practices almost always do; a common Tārā puja, such as the Praises to the Twenty-One Tārās, uses ordinary offerings.
- The Yamāntaka practice (*Yamāntaka* यमान्तक; གཤིན་རྗེ་གཤེད *shinjé shé*), a protector practice, carries a tsok commitment.
  A day labelled "Protector puja" can therefore be a tsok day as well, which is why the example labels the 29th a tsok day like the 10th and 25th, and keeps it at empowerment required.
- Across Highest Yoga Tantra lineages the 10th (the Heruka day) and the 25th (the Ḍākinī day) are the baseline tsok days, and someone holding several empowerments can meet all their tsok commitments there with one practice, such as Guru Puja.
- Centres adjust: because the 25th and 29th are four days apart, some combine their monthly practices or move them to the nearest weekend.
- Kālacakra (*Kālacakra* कालचक्र; དུས་ཀྱི་འཁོར་ལོ *dükyin khorlo*) centres, such as Jonang or Rimé groups, often hold tsok on the full moon, the new moon and during eclipses.

The last two points are why practice days are configuration and not engine: the same lineage keeps the same practice on different days in different places, and a configuration is where a community says which.

### Naming the days by their dedication

Because the labels mark a date and not a practice, the example names the 10th, 25th and 29th by what the **day** is dedicated to, which names no single practice and so invents none.
The names rest on sources read on 2026-11-11:

- **The 10th: Heruka Day.** Philippe Cornu's *Tibetan Astrology*, summarising Dudjom Rinpoche, as published by Shambhala Publications: "In the three schools of the New Tradition (Kagyü, Sakya, and Geluk), the 10th day of the month is sacred to Heruka, the wrathful form of the buddhas."
  Lama Zopa Rinpoche's advice on tsog offering rests on the Heruka Root Tantra — "Every waxing and waning of each month do tsog" — which he glosses as the 10th and the 25th.
  **The Nyingma call the same day Guru Rinpoche Day**: "The 10th is Guru Rinpoche day", in the same book, and so do Lion's Roar and Dzogchen College's practice calendar.
  The example follows the New Tradition schools, which also pairs the day with the Ḍākinī Day; a Nyingma centre renames it in its own configuration.
- **The 25th: Ḍākinī Day.** "25th day: Day of the dakinis", in the same book; Lion's Roar and Dzogchen College agree.
- **The 29th: Dharma Protector Day.** "29th day: Day of the Dharmapalas, protectors of the Dharma", in the same book.

The other monthly dedications differ between traditions — the 15th is the Amitābha day in some, while FPMT prints Medicine Buddha on it — so only these three are named this way.

## What is still open

- **Established Tibetan headings for the three levels**, if centres use any; a question for a teacher.
- **Naga puja's three dates that appear only in some years**, and the remaining FPMT labels whose rules are unsourced.
- **How a fire offering's count treats a doubled or skipped day**, which Lama Zopa Rinpoche's advice tells the reader to check and does not explain; a question for a Tibetan teacher or scholar.
