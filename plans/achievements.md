# Achievements plan

An achievement should be a small, true record of something a person did, kept forever once earned. GuerillaType's achievements fail that test in ways people can see: badges disappear, empty runs earn dozens, and the count on the stats page promises 249 when no one can reach more than 207. This plan finishes the inspection, fixes the defects, cuts the catalog to one honest definition per achievement, and then builds a display worth opening.

## Where things stand

**Progress.** Phase 1 is on main (October 2026; `check-achievements` A to F). Phase 2, item 1 is done (1 November 2026): one definition per id, 204 in all, with an alias table for the three ids that were second names. The rest of phase 2 and phases 3 to 5 are not started, except phase 4's games: eight achievements in a Games group, judged from each game's own results at the end of a round (8 November 2026; notes/games-review.md, `check-games` E). The survey below describes the catalog as it was found. On 22 November 2026 the owner asked for many more achievements and for no group of one: the catalog grew to 507 (514 with accounts) in 35 groups (36), every group holding four or more, each new one judged from what a profile already keeps; the ids of every release are in `scripts/lib/achievement-ids.json` and `check-achievements` I to M hold the rest. Decision 4's recommendation of 150 to 180 is superseded by that request.

The survey of 15 October 2026 read every line of `src/assets/js/engine/achievements.js` (the catalog is at lines 49 to 791, the evaluator at 803 to 834) and ran simulations against copies of it. The full table of entries (id, source line, group, name, description, secret flag and condition) is saved in [`notes/achievements-catalogue.tsv`](../notes/achievements-catalogue.tsv).

**The catalog.** It has 249 entries but only 207 distinct ids: 27 ids are defined two or three times. Behind the 207 ids there are only about 171 different conditions, because pairs such as `vol-1k` and `first-1k-chars` test the same thing. Fifteen names are used by two different achievements, among them "Comeback", "Night owl", "Halfway there" and "Weekend warrior". Seventeen are flagged secret, and nothing reads the flag. No achievement has an icon or a tier; the grid shows a star for earned and a dot for locked.

**How it works.** Achievements are judged only at the end of a recorded run (`session-recorder.js:359-361`). The stored list is a bare array of ids with no dates, and each run replaces it with whatever passes at that moment. Sync takes the union of two devices' lists. Nothing is judged on page load, after an import or after a sync.

**Defects, by severity.**

- **Critical: earned achievements are taken away.** Because each run replaces the list, a badge disappears as soon as its condition stops holding. Every streak badge tests the current streak, so missing one day removes them all, and reaching the streak again celebrates them a second time. History badges vanish when old runs fall out of the 1,000-run store. With sync on, the union brings them back and the next run removes them again, so the count on a public profile rises and falls.
- **Critical: runs with no real typing count in full.** Escape commits a run even with no keystrokes, and nothing requires a minimum. Six presses of Escape on six test lengths unlocked 13 achievements in simulation, including every endurance badge up to "Hour of typing". Two correct keys in a tenth of a second, then Escape, scored 218 wpm and unlocked 33. Empty runs also count as streak days.
- **High: duplicate ids show one description and pass on another.** "Comeback", described as "Practice again after a 7+ day gap", actually unlocks when you beat your best by 5 wpm. "Night owl", described as between midnight and 4 AM, unlocks at 4:30. "Weekend warrior", described as a Saturday and a Sunday, unlocks on five Saturdays.
- **High: 16 achievements can never unlock**, because they test data the site does not keep: the typed text (eight easter eggs, which privacy rightly forbids storing), the drill id, a left-thumb key no layout produces, book character counts, and a lifetime total that does not exist.
- **High: challenge and lesson achievements arrive one run late**, because they are judged before the challenge and lesson bests are written (`practice-boot.js:1609` against `1638` and `1650`).
- **High: secret achievements are shown**, conditions and all.
- **Medium:** about twenty conditions disagree with their descriptions (the full list is in the survey; examples: "Challenge sweep" needs 11 of 38 challenges; the "Polyglot" family counts word lists, so English 1k and English 5k are two languages; "Zen master" reads the time setting, so a two-second run with the timer set to 30 minutes earns it). Pinned custom texts count as lessons. Runs flagged as suspect count everywhere except best speed. Nothing is judged after an import or a sync. Time-of-day badges re-date old runs when a device changes time zone.
- **Low:** unlocks on the home sprint are silent; earned and locked look the same to a screen reader; no unlock dates; the analytics event is never sent.

**Gaps.** Games, drills, layouts, real languages, parables, finishing a chapter or a book, 27 of the 28 lesson stages, and 12 of the 38 challenges have no achievements at all.

**Copy.** Names and descriptions mix instructions, fragments and tenses; use jargon ("PR", "gauntlet", "chars", "sub-60%"); reuse labels with different meanings ("Above average" for both 60 and 85 wpm); and lean on jokes that will age ("Mach 1", "Tempo lord", "The ceiling"). One reads "Type a epic-length quote".

## The standard

The model is the achievement systems of the big game platforms (Steam, Xbox, PlayStation), which, from general knowledge, share these rules:

- **An unlock is permanent**, and its date is kept.
- **One definition per achievement**, and its description states the condition exactly.
- **Every achievement can be earned.**
- **Hidden achievements stay hidden** until earned, shown only as "Hidden achievement".
- **Progress is visible** for anything that counts ("42 of 100 runs").
- **Ladders are grouped**: 20, 40, 60 wpm and so on appear as one card with tiers, not as twenty-six cards.

GuerillaType should meet all of these, and add three of its own: achievements only for real practice, never for publicity or money; an announcement every screen reader hears; and a gate that proves all of the above on every build.

## The work

### Phase 0. Finish the inspection

The code has been read; what remains is to prove each finding with tests.

1. **Generate the catalog table by script.** The table in `notes/achievements-catalogue.tsv` was written by a one-off script during the survey; a script kept in the repository, writing it straight from the catalog, lets it be compared after every change.
2. **Build a fixture harness**: about thirty small profiles (a new visitor, an empty Escape, a two-key run, a streak broken and rebuilt, a traveler across time zones, a profile at the 1,000-run cap, a synced pair) and run every achievement against each.
3. **Record, for each achievement**: can it be earned at all, does any fixture earn it wrongly, and does any sequence of runs take it away. That table is the baseline every later phase must improve.

### Phase 1. Stop the damage

Small, and urgent: every day it waits, people lose badges and gain false ones.

1. **Never take an achievement away.** Judging adds to the stored set and never removes from it. Store the date of each unlock in a new `achievementDates` map beside the existing array, which stays for the public count and for sync; sync keeps the earlier date when two devices disagree. This is a schema 7 migration, with the date for existing unlocks recorded as "before dates were kept".
2. **Count only real runs.** A run counts toward achievements, streaks and XP only when it has at least a minimum number of keystrokes and of seconds (see the decisions below), and is not flagged as suspect. Endurance badges and Zen master measure the time actually typed, not the timer setting.
3. **Judge after everything is written.** Move the evaluation after the challenge and lesson bests in `practice-boot.js`, so those badges arrive on the run that earned them.
4. **Streak badges read the longest streak**, not the current one, so a missed day costs the streak but never the badge.

What was taken away by the old code cannot be recovered from stored data, because no dates were kept. Phase 4's re-judging of history will restore whatever the stored runs still prove.

### Phase 2. One honest catalog

1. **One definition per id.** (Done on 1 November 2026: 204 ids, each defined once; `ALIASES` in `engine/achievements.js` maps time-day-early-bird, time-day-lunch and time-day-night-owl to the ids kept; `check-achievements` G.) Remove the 42 redundant entries. Where two ids test the same thing, keep one and map the other to it in an alias table, so that anyone who earned the old id keeps it. The count shown anywhere is computed from the catalog, never typed by hand; remove "249" from `megamenu.js:18`, `features.md:105` and `PARITY.md:64`.
2. **Make all sixteen earnable, or retire them.**
   - The easter eggs are judged from the finished run while it is still in memory, and only the achievement id is stored, never the text. Privacy is kept.
   - The drill id is stored on the run.
   - Book character counts are kept as the books are typed.
   - The left-thumb badge is retired.
   - The missing lifetime total is read from the field that exists.
   - "Library reader" is redefined around something the site records.
3. **Make every condition match its description.** Work through the survey's list one by one. Where the condition is right and the words are wrong, change the words; where the words describe a better goal, change the condition. "Polyglot" must count real languages, not word lists.
4. **Pinned custom texts stop counting as lessons.**
5. **Store the local hour and weekday on each run**, so that "Night owl" means the hour where the person was, and travel does not re-date old runs.
6. **Hidden means hidden.** Secret achievements show as "Hidden achievement" until earned.

### Phase 3. A display worth opening

1. **Group by family, with ladders.** Speed, accuracy, endurance, streaks, volume, lessons, challenges, library, games, exploration. A ladder is one card with its tiers marked, its next tier named, and a progress bar ("Speed: 60 wpm reached; next, 70 wpm").
2. **Show progress for anything that counts**: "312 of 500 runs", "6 of 10 books started".
3. **Show the unlock date** on every earned card, and a short "next up" row of the three nearest goals.
4. **Give each family a monochrome icon and each tier a mark**, from the icon plan.
5. **Announce every unlock** on the results card, in a live region a screen reader hears, and after the home sprint, which is silent today. Retroactive unlocks are added quietly and listed under "Recently earned" on the stats page, without a celebration on an unrelated run.
6. **Earned and not earned are told apart in words**, not by a star and a dot alone.
7. **The public profile keeps publishing a count only**, as it does now. Nothing about individual achievements becomes public.

### Phase 4. Re-judge history, and fill the gaps

1. **Judge on page load of the stats page, after an import, and after a sync**, adding anything the stored runs prove, dated by the run that proved it where that can be known.
2. **Fill the gaps**, aiming at quality rather than count:
   - lessons: one per stage, and the course milestones from the lessons plan;
   - drills: a ladder for drills completed, and one for each drill family;
   - games: a modest set per game, recorded from the game's own results;
   - layouts: finishing the foundation lessons on a second layout;
   - languages: practicing in a second and third real language;
   - books: finishing a chapter, finishing a book;
   - challenges: one for each of the 12 without;
   - levels: a ladder on XP levels.

   No achievement rewards sharing or publishing a profile. Both would push people toward making things public.
3. **Settle the catalog at a size where each achievement means something.** Recommendation: between 150 and 180, every one earnable, every description exact.

### Phase 5. The words

Rewrite every name and description to the rules in the [copy plan](copy.md):

- **Names** are short noun phrases, with no jokes that will age.
- **Descriptions** are one instruction to "you", in the present tense, stating the exact condition, for example "Type at 60 wpm or faster in a test of at least 30 seconds."
- **Numbers and units** are written the same way everywhere, with no jargon ("personal best", never "PR").
- **No name is used twice**, and no two descriptions claim the same rank.

### The gate

A new `check-achievements` gate runs the fixture harness and fails the build when:

- an id is defined twice, or a name is used twice;
- an achievement cannot be earned by any fixture;
- any sequence of runs removes an achievement;
- an empty Escape run, or a two-key run, earns anything;
- a challenge or lesson achievement arrives a run late;
- a secret achievement is shown before it is earned;
- a count of the catalog is typed anywhere instead of computed;
- a description breaks the copy rules (a short lint: no "PR", no "≥", a full sentence, a stated number).

## How we will know it is done

The gate passes. The baseline table from phase 0 shows every achievement earnable, none earned wrongly, none ever removed. The stats page shows families, ladders, progress and dates, reads correctly with a screen reader, and its total is the true total.

## The achievements wave (December 5, 2026)

The owner, December 5, 2026: "I see massive room for expanding our achievements tiers/options," and, on the recommendations below, "I accept your recommendations, write it into the plan for both achievements and rank structure." The rank half is plans/ranks-and-honors.md.

**Where it starts.** The engine defines 534 achievements in 40 groups (506 shown without accounts). Seventeen are hidden. Stats shows progress on six ladders (speed, runs, streak, level, characters and hours); every other achievement is a card that is either earned or not. That is already more than most large games carry, so the wave expands in depth, not in count: a flat grid of a thousand cards would mean nothing and would break the Stats page's calm ceiling and size budget.

**The owner's decisions:**

1. **A wave of its own**, after the quality wave, planned in detail in a session of its own, with ranks and honors as its second half.
2. **Plain numbered tiers** ("Endurance, tier 3"). Bronze to Diamond stays the name of the speed challenges alone.
3. **Each tier pays a small amount of GuerillaCoin**, with the amounts set in the Quarters wave so the economy is planned in one place.
4. **Rarity, with accounts.** "Earned by 4% of people," counted from the account service's totals of synced achievements, rounded, and shown only once 30 or more people have earned it. The build without accounts shows no rarity. This replaces decision 5 below for the build with accounts; nothing is gathered from anyone's browser beyond what sync already keeps.
5. **Dated achievements are yearly only**, never a limited-time offer.

**What it builds:**

1. **Families with tiers.** The 534 cards fold into about 120 to 150 families, each one card with five to seven tiers, a progress bar and the next step named ("Endurance: tier 3 of 6, 41 of 60 minutes"). Every mode, text kind, game and layout has a family: play it, master it, go deep in it. About 1,200 to 1,500 tier steps behind fewer cards than today.
2. **Collections that grow with the library.** Every myth, a whole book, a cookbook's recipes, each 911 call type, the encyclopedia from A to Z, each layout and each language, counted on the family's card ("12 of 94 myths typed"), never a card each. A collection's size is computed from the library.
3. **Tiers above the present top** for people who stay for years: ten million characters, a 1,000-day longest streak, 500 hours.
4. **More hidden achievements**, from 17 to 30 or 40, each judged from data the site already keeps, never from the typed text.
5. **Dated achievements:** Your year in typing, the text of the year, and twelve monthly goals in one year, each earnable only in its year and kept forever.
6. **Together**, in the build with accounts only: duels, camps, teams and classes, for practice, never for publicity.
7. **Rarity**, as in decision 4.
8. **Ribbons.** The top tier of each family awards a ribbon worn under the rank (plans/ranks-and-honors.md).

**What comes first.** Phase 3 here (one card per ladder, partly built in `stats/achievements-view.js`, `ladderOf`), phase 4 (judging history on load, after an import and after a sync) and phase 5 (the words). Then each new family is mostly data, and the gate proves that every tier can be earned, is judged from data the site keeps, and states its condition exactly. No tier is ever taken away, and no earned achievement is lost when cards fold into families: each old id maps to its family's tier, dated as before.

## Decisions for you

1. **The minimum for a run to count.** Decided on 15 October: at least 20 keystrokes and at least 5 seconds of typing, and not flagged as suspect. The same rule governs streaks and XP, so that "a run" means one thing everywhere.
2. **Streak badges.** Recommendation: base them on the longest streak ever reached, so a missed day never costs a badge.
3. **Easter eggs.** Recommendation: keep them, judged in memory at the end of the run, so nothing about the typed text is stored.
4. **The size of the catalog.** Recommendation: 150 to 180 achievements, every one earnable.
5. **Rarity** ("earned by 4 percent of people"). Recommendation: no. (Replaced for the build with accounts on December 5, 2026; see "The achievements wave".) It needs data from everyone's browser, which the site's privacy rules rightly forbid.
6. **The hand-granted label on public profiles.** Decided 8 November 2026: removed. No badge is granted by hand; Early adopter, worked out from an account's age, is the only badge a public profile shows (migration 0010 drops the table that held hand-granted ones).

## Quiet standard (added 14 November 2026)

Every page this plan adds meets the standard in [quiet.md](quiet.md), section 3: 44 px targets, no text under 12 px, labels only with the help in the guide behind an information button, at most two levels, one primary action, and the calm gate passed with no ceiling raised unless the owner says so. Achievements follow T3 and T4 (quiet.md, section 2): the three nearest goals first, then groups that open their badges; new badges add rows inside those groups, never new sections on Stats.
