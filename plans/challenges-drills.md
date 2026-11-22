# Challenges and drills plan

A challenge should be a clear goal a person can meet, see they have met, and want to meet again a little faster. A drill should give the hands one thing to learn, on the keyboard they actually use, until it is easy. Today there are 38 challenges and 72 drills, written by hand, most of them fixed lists of a few dozen words. Several say one thing and do another, the drills keyed to the rows and fingers are right only on QWERTY, and neither kind keeps much of a record. This plan sets out what is there, then a way to grow both into large catalogs made from data, so that the count can be in the thousands without anyone writing them one by one.

The lists themselves (search, filters, sort and progress on /challenges/, /drills/, /lessons/, /wordlists/ and the library's lists) were built on 8 November 2026, on `task/mode-pages`. They are the first part of the work below, and they are made to hold catalogs of this size.

## Where this stands (8 November 2026, `task/library-lists`)

The owner accepted all twelve decisions below on 8 November 2026.

- **Phase 0, done.** Assists off in a challenge and nothing cleared by a flagged, modified or assisted run; timed challenges stream; `testText` everywhere; Mountain climb's third part; the numbers, punctuation, symbols and code sources read the site's lists; Zen out (its old link opens Zen); `challengeTries`; the finger drills on their own keys; the drill data made true from its words; a message when a drill cannot be typed on the layout; `drillBests` and the done rule (95% over 20 keys), with sync.
- **Phase 1, done.** `engine/catalog.js` holds the families, recipes and aliases (`CHALLENGE_ALIASES`, `DRILL_ALIASES`); positional key sets from the registry on all 31 layouts; text recipes for every family, made per run. No separate practice-word generator: a drill of keys too few words fit types groups of its own keys, every key at least once. `scripts/check-catalog.mjs` (`npm run catalog`) is the gate.
- **Phase 2, done.** 539 challenges in 145 ladders from 14 families; the page by ladder; a daily and a weekly by the date; consistency goals; achievement ladders (a first tier per family, totals, dailies in a row, weeklies). Tiers are named by goal; Bronze to Diamond keep their names on Speed, 60 seconds. One link-preview card per ladder, none per tier (`lib/og/content-cards.js`).
- **Phase 3, done.** 250 drills on /drills/ (the 72 written ones and the recipes not about one language) and 2,006 on 17 language pages, /drills/<code>/; done, best and last typed on the list and the card; your keys from the adaptive model and the missed words; drill achievements. No page and no card per drill: each is a query-parameter link.
- **Phase 4, half done.** The touch rule (drills of places hidden on a touch screen, one line and Show them). Not done: the "For you" line, and a phone's challenge bests kept apart.
- **Phase 5, partly done.** Counts computed everywhere; `check-mode-pages` covers the ladders and a language page. Not done: `menu-coverage` changed to "every family and every old id".

## Where things stand

From a survey of the code on main (85a4527) on 8 November 2026: `src/_data/challenges.js`, `src/_data/drills.js`, `engine/challenge-runner.js`, the practice page (`pages/practice-boot.js`), `engine/session-recorder.js`, `engine/achievements.js`, `engine/skill.js` and `engine/adaptive.js`.

### How a challenge runs

- A card on /challenges/ opens `/practice/?mode=…&challenge=<id>`. The practice page finds the challenge in `/data/challenges.json`, sets the mode and length from it, and builds the text with `buildSourceText()`.
- A challenge may declare rules (`stopOnError`, `confidenceMode`, `forgiveErrors`, `scoreFrom`), and the page lays them over the person's settings for that run. Three challenges use this.
- At the end, `evaluateGoal()` compares speed and accuracy (and consistency, which no challenge uses) with the goal. A cleared challenge writes `challengeBests[id] = { wpm, acc, at }`, kept only when it beats the last one. A challenge that is tried and not cleared leaves nothing but the run in history, where `link.challengeId` and `link.challengeOk` record it.
- The text never follows the person's language: every word challenge reads `en-1k` or `en-5k`.

### How a drill runs

- A card on /drills/ opens `/practice/?mode=words&words=20&drill=<id>`. The drill's own `words` array is the text: up to 40 of them, weighted toward the characters in that drill the person types worst (`drillText()`, the one part that adapts). Two drills are "ordered" and run in sequence.
- A drill has no pass rule, no best and no "done". The run is recorded with `link.drillId`, and nothing reads it.

### What a run feeds

- **History and stats:** every challenge and drill run is an ordinary run in history.
- **Personal bests:** a challenge run sets no test best (it is practice by its mode or by its challenge), only its challenge best. A drill sets none.
- **Achievements:** 21 achievements read `challengeBests` (one per tier, ten named challenges, "Challenge sweep" for eleven of them). None reads drills, though the drill id is now on every run.
- **XP and level** (`engine/skill.js`): a run feeds the skill table of its layout and kind of input, whatever it was, unless it was failed, flagged, assisted, typed with modifiers or through an input method, or shorter than 10 seconds and 20 keys. So challenges and drills move XP only through the keys typed. That is right: XP measures skill, not attendance.
- **Assisted and modified runs clear challenges.** `evaluateGoal()` checks only that a run did not fail. A run with Ignore capitalization on clears the Uppercase sprint; Skip punctuation clears the Punctuation gauntlet; a run with modifiers, or one flagged as suspect (over 285 wpm), writes a challenge best. The achievements that read those bests then follow.

### The challenges, one by one

| Challenge | What it teaches | Text and rule | Verdict |
|---|---|---|---|
| Sprint, Lightning, Blitz, Two minutes | Speed at a set length | en-1k, 60 s at 60, 15 s at 80, 30 s at 70, 120 s at 65 wpm | Good goals. Sprint sits between Bronze and Silver and is the same test with another goal. |
| Bronze to Diamond tier | A speed ladder | 60 s, 40 to 130 wpm, 80 words | The idea is right. But a timed challenge draws a fixed number of words and gets no more (timed tests stream more; challenges are excluded): Gold ends after 80 words, about 53 s at 90 wpm, and Diamond after about 37 s. The "60 seconds" is not true above 80 wpm. |
| Marathon, Ten minutes, Hour of power | Endurance | 300 s, 600 s, 3,600 s on en-1k | Hour of power asks for 4,000 words from a 1,000-word list and gets 1,000 (`uniformText` stops at the end of the list), so the run ends after about 25 minutes at 40 wpm. Ten minutes ends early above 80 wpm. |
| 50, 100, 200, 500, 1,000 words | Distance | en-1k or en-5k | Sound. 100 words at 70 wpm is harder than 200 at 60; the goals were set by feel. |
| Perfect 100, Precision run, Alphabet sprint, Numbers and alphabet | Accuracy | 100% or 99% | Good, and the hardest to game. Numbers and alphabet asks for 100% across shifted capitals: harder than its card suggests. |
| Stop on error, No backspace, The comeback | A way of typing | Declared rules | The three that use rules, and they work. "No backspace" is really "No fixing" (confidence mode max). |
| Quote chase, Long quote, Poetry run, Famous speech, Pangram run | Real text | A random quote, poem, speech lesson or pangram | Fine. Each run is different, so a best compares different texts. |
| Mountain climb | Rising difficulty | Words 1 to 200, 201 to 1,000, then 1,001 on, all from en-1k | The third part is empty: en-1k has 1,000 words. It climbs once and stops. |
| Numbers gauntlet, 100 numbers | Numbers | The 77-word numbers list | "100 numbers" draws 50: the source ignores the count. |
| Punctuation gauntlet, Symbols only | Marks | A built-in list of 10 contractions | "Symbols only" promises brackets, quotes and operators; it types `it's` and `don't`. Both draw 10 words, not 30. |
| Code mode, Code marathon | Code | A built-in list of 19 tokens | "Code marathon" promises 200 tokens and types 19; neither uses the site's 24 code word lists. |
| Uppercase sprint | Shift | The acronyms list, 40 of 100 | Fine, but cleared with Ignore capitalization on (above). |
| Zen | Nothing | No goal | Not a challenge. Any run "clears" it and writes a best. |

### The drills, one by one

| Family (count) | What it teaches | Verdict |
|---|---|---|
| Rows and hands (6): home, top, bottom, left hand, right hand, top right | Where keys are | QWERTY only. The home-row drill fits 3 of the 31 layouts the site supports (QWERTY US and UK, Polish) and the bottom-row drill the same 3. On Dvorak or Colemak "Home row" drills keys all over the board. "Top row" has `tower` twice; "Right hand" has `limpy`, which is not a word. |
| Fingers (8) | One finger's column | Right idea, QWERTY only (the right pinky fits 3 layouts). Three use other fingers: the left index drill types `brag` and `right` (a, e, i, h), the right index `human` and `rhythm` (a, k, p, e, r, t, g, o, c), the left middle `edged` (g, a). |
| Letters (4): vowels, alpha mix, A to Z, Z to A | The alphabet | Fine as warm-ups. |
| Pairs and groups (10): th, he, in, er, an, re, tion, ing, ent, est | Common letter pairs | Real words, 20 to 24 each, fixed. English only. Same text every time, so they can be learned by heart. |
| Words (9): two-, three-, four-letter words, speed bursts, doubles, rare letters, palindromes, Greek letters, tongue twisters | Rhythm | "Tongue twisters" promises "continuous text" and shuffles its words. |
| Capitals and Shift (4): acronyms, proper nouns, camelCase, Roman numerals | Shift | Fine. |
| Numbers (5) and numpad (6) | Digits | The numpad set is the best-made part of the catalog (it is written to the pad's real keys). On a phone neither has a pad. |
| Punctuation (4) | Marks | Small but sound. |
| Code (11) | Syntax | Good shapes, small sets. Several type characters their `keys` do not list (math has `&&` and `||`; Tailwind has `:`). |
| Addresses and paths (4): emails, URLs, handles, paths | Real-world strings | Useful and rare among tutors. |

**On other layouts.** 63 of the 72 drills cannot be typed at all on the Russian layout and 65 on the Ukrainian (they are in Latin letters, which those layouts do not carry), and 12 have characters that AZERTY or QWERTZ do not put on a key. Nothing tells the person. The lessons have the same problem (see the [lessons plan](lessons.md)).

**On phones.** Everything runs on a phone, and the touch track keeps phone typing out of the keyboard's XP. But a drill of finger columns or numpad keys means nothing on glass, and nothing says so.

### Duplicates and gaps

- **Duplicates.** Sprint and the tiers; the drill and the challenge both called Numbers; the Punctuation drill, the Punctuation mix drill, the Punctuation gauntlet and the punctuation word list; Alpha mix and Three-letter words; Speed burst (short) and Two-letter words; the "in" pair and the "-ing" group.
- **Gaps in challenges.** No consistency goal (the code supports it); no challenge in any language but English; no daily or weekly challenge; no ladder beyond speed; no challenge on the person's own weak keys; no challenge for the library (a page of a book, a whole poem).
- **Gaps in drills.** No drill for a single key, a key pair, a same-finger pair, a row on the person's own layout, Shift with the opposite hand, the space bar, or a word frequency band; no drill in any language but English; no drill made from the person's own record (the adaptive mode and "My missed words" do part of this, outside the drills).
- **Gaps in the record.** No best, no "done" and no "last played" for a drill; no record of a challenge tried and not cleared, except in history.

## The standard

From general knowledge of other tutors, not from a check made today, and for their ideas only: no code or text from any of them, and none from any GPL or AGPL source.

- **Per-key mastery** (adaptive lesson sites): a key counts as learned only when it is fast and accurate enough, and practice adds the next key then. The site's skill table already holds per-key speed and misses.
- **Stars and rising targets** (school typing curricula): every exercise has a clear target and three grades.
- **Leveled challenges** (many games and tutors): one goal in a ladder of tiers, shown as one card with its next tier named.
- **Daily goals** (Duolingo-style streaks, typing sites' daily tests): one challenge a day, the same for everyone, nothing to sign up for.
- **N-gram drills with thresholds** (open n-gram trainers): a pair or group repeated until it is typed at a target speed, then the next.
- **Code by language** (code typing sites): the punctuation, brackets and keywords of one language.

GuerillaType should do all of this and add three things none of them does together:

- **Every positional drill follows the person's own layout**, from the first key, on all 31 layouts.
- **Every count is computed from data**, so the catalogs can be large without a sentence on the site going false.
- **Nothing is locked and nothing is public.** A tier or a drill can always be opened; a record stays in the person's browser unless they share it.

## The design

### One idea: families and recipes

A **family** is one kind of goal or drill, with its parameters as data. A **recipe** is one family with one set of parameters. Every challenge and drill on the site is a recipe, so:

- the catalog is a small hand-written table of families and parameter ranges, and a generator that multiplies them out;
- the text of a run is made when the run starts, from the recipe, the person's layout and their language, never stored;
- an id names a recipe, not a text, so it is stable when the word lists change.

Ids are short and readable: `sp-60-70` (speed, 60 seconds, 70 wpm), `key-KeyF` (the key at the F position), `bg-en-th` (English pair "th"). Every one of today's 110 ids keeps working through an alias table, the way the achievements keep their old ids (`ALIASES` in `engine/achievements.js`), so no best, link or achievement is lost.

The generator is one module (`engine/catalog.js`), with no imports from the page, that the build and the browser both read, as `engine/course.js` is today. The build writes the catalog's facts (id, name, line, family, facets) into the pages; the browser builds the text.

### Challenges

**Goals.** A challenge's goal is one or more of: speed, accuracy, consistency, a minimum length typed, and a way of typing (no fixing, stop on error, only the second half counts). The runner already has all of these but consistency in use.

**Families, each a ladder of tiers.**

| Family | Parameters | Tiers |
|---|---|---|
| Speed | 15, 30, 60, 120 seconds | 20 to 150 wpm in steps of 10, at 95% accuracy: 14 tiers |
| Distance | 25, 50, 100, 250, 500, 1,000 words | 20 to 120 wpm: 11 tiers |
| Accuracy | 50, 100, 250 words | 97%, 98%, 99%, 100%, each at 20, 40 and 60 wpm |
| Endurance | 5, 10, 20, 30, 60 minutes | 30 to 90 wpm: 7 tiers |
| Consistency | 60 and 120 seconds | 70%, 80%, 90% consistency at 3 speeds |
| No fixing | 50, 100, 200 words | 95%, 97%, 99% at 3 speeds |
| Stop on error | 50, 100 words | 3 speeds |
| Second wind (scored second half) | 2, 4, 10 minutes | 3 speeds |
| Language | each of the 59 word lists of a language | 30, 45, 60 wpm over 60 seconds |
| Code | each of the 24 code lists | 25, 35, 45 wpm over 50 tokens |
| Marks | numbers, punctuation, capitals, symbols | 3 speeds each |
| Texts | a quote of each length, a poem, a speech, a page of a book, a parable | 3 speeds each |
| Your keys | the person's 5 weakest keys or pairs (below) | 3 speeds |

That is about 540 challenges, from a table of about forty lines. The page shows each family's ladders as one row per ladder with its tiers marked and the next tier named ("Speed, 60 seconds: 70 wpm cleared; next, 80 wpm"), and the filters open a ladder out into its tiers.

**Daily and weekly challenges.** One challenge a day and one a week, chosen from the catalog by a seeded pick on the date, so everyone sees the same one without any server, and with accounts off as on. The daily is short (under two minutes), the weekly a longer goal. The record is the person's own: cleared or not, and a run of days cleared. With accounts on, the existing ranked daily stays what it is, a separate thing with a leaderboard.

**Fixes to make first (phase 0).**

1. A challenge run with an assist on, modifiers on, or flagged as suspect clears nothing; the card says why. Better still, a challenge turns the assists off for its run, as it already lays its own rules over the profile, and the card says so.
2. Timed challenges stream text, as timed tests do, so "60 seconds" is always 60 seconds.
3. Draw with `testText()` instead of `uniformText()`, so a long challenge never runs out of words.
4. Mountain climb uses a list long enough for three parts, or its third part goes.
5. The numbers, punctuation, symbols and code sources read the site's own word lists (numbers, punctuation, the 24 code lists), at the length the card says.
6. Zen leaves the challenges; it is a mode.
7. A challenge tried and not cleared is recorded (`challengeTries[id] = { n, at }`), so the page can say "Tried".

### Drills

**Positional drills follow the layout.** A positional drill names physical keys, not letters: "the home row", "the left index finger's keys", "the key at F". At the start of a run the generator reads the person's layout from the registry (`engine/layout-registry.js`, which already holds the row and finger of every key on 31 layouts plus the pad) and makes the text from the letters on those keys. The page draws the same keys for that layout. Today's "Home row" becomes this; on Dvorak it drills a o e u i d h t n s.

**Families.**

| Family | Per layout or language | About how many |
|---|---|---|
| One key, with its neighbors on the same finger | each of the 47 main keys, per layout | 47 |
| One finger, one row, one hand, both hands | per layout | 8 + 4 + 2 |
| Building blocks: home row plus one more key, in teaching order | per layout | 30 |
| Row pairs and reaches (home and top, home and bottom, a finger's full column) | per layout | 16 |
| Same-finger pairs (the pairs one finger types twice, which differ by layout) | per layout | 1 |
| Shift with the opposite hand; the space bar after each finger | per layout | 2 |
| Letter pairs and groups | the top 60 pairs and 40 groups of each language | 100 per language |
| Words by frequency band | 1 to 100, 101 to 200, ... up to 5,000, per word list | about 25 per list |
| Numbers and symbols | digit pairs, each symbol with its row, money, dates, times, phone numbers, the pad | about 40 |
| Code syntax | per code list: brackets, operators, keywords, a line shape | 4 per list, 96 |
| Your keys | your weakest keys, weakest pairs, slowest keys, missed words, same-finger pairs | 5 |

Positional families are counted once (a recipe follows whatever layout is chosen), and language families once per language. With the 17 languages that have a 5,000-word list (English and 16 others), the catalog is about 2,300 drills; with all 38 languages, about 4,500.

**Text that is real and fresh.** A drill's text comes from, in order: real words of the person's language that use only the drill's keys; then, when too few exist (the first key drills), short pronounceable practice words made by a generator written for this project, as the [lessons plan](lessons.md) describes (no runs like "rrlsr", a vowel in every syllable); then the drill's own characters in groups. Every run is seeded afresh, so no drill can be learned by heart. The word filter applies, as it does to every word list and drill today.

**A drill is done** when a run of it reaches its target: one rule for all, 95% accuracy over at least 20 keys, with no speed needed (see the decisions). The page shows done, the best speed, and when it was last typed. A drill can be typed again at any time.

**Weak-key drills.** "Your keys" reads the skill table the person already has (`engine/skill.js`, per layout and kind of input): the five keys and the five pairs furthest below their pace, the slowest keys, the words in "My missed words", and the same-finger pairs on their layout. They change as the person improves, and they say so ("Your five slowest keys: q, z, x, b, p"). They need nothing new stored.

### How they feed the record

- **Stats.** Each run carries its recipe id, family and tier in `link`, as it carries `drillId` and `challengeId` now. The stats page can then show "Drills, by family" and "Challenges cleared, by family" from history alone.
- **Bests.** `challengeBests` and a new `drillBests`, both keyed by recipe id, both written only by a fair run (not failed, flagged, assisted or modified). Sync merges them as it merges `challengeBests` today (`maxByField`).
- **Achievements.** Ladders, not one badge per item, as the [achievements plan](achievements.md) says (phase 3): "Speed ladder: 3 of 14 tiers", "Drills done: 120", one per family for clearing its first tier, "Daily challenge: 7 days in a row" (read from the longest run, so a missed day never takes one away). Nothing for sharing.
- **XP.** No change. XP measures skill from the keys typed, so a drill of weak keys raises it the honest way, and no goal of its own adds to it.
- **The adaptive mode** stays as it is. "Your keys" is the drill form of the same data, with a goal.

### Phones

- Every family that does not depend on finger positions runs on a phone: speed, distance, accuracy, words, pairs, numbers, symbols, code. On a touch screen the run feeds the touch track, as now.
- Finger, row, hand, pad and same-finger drills are kept for keyboards. On a touch screen without a physical keyboard switched on in Settings, the drills page leaves them out of the list by default and says so in one line, with a way to show them.
- The challenge goals are the same on a phone, and the card says when the run was on touch. A phone's own bests are kept apart, as the skill tracks are.

### The pages

The list controls built on 8 November are the frame: search, filters, sort, a count computed from the data, the person's progress, all in the address and remembered. On top of them:

- **Challenges** are listed by ladder, one row each, with the tiers as small marks and the next tier as the Start button's target. A filter for family, length, goal and status; sorts by default order, name, difficulty, newest, your best and recently played.
- **Drills** are listed by family, with the keys of each drawn for the person's layout. Filters for family, row, finger, hand, language and "suits my layout"; the same sorts.
- **A short "For you" line** above each list: the daily challenge, the next tier of the last ladder played, and the weakest-key drill.

## Monthly and yearly challenges (added 12 November 2026)

The owner asked for a yearly challenge, for people who like a long goal. With the daily and weekly ones it makes a set of four:

- **Monthly:** one goal for the month, the same for everyone, chosen by a seeded pick on the month like the daily and weekly: for example "Type 50,000 words", "Finish a book", "Hold 40 wpm for 20 minutes".
- **Yearly:** one long goal for the year, with tiers so it suits beginners and fast typists alike: for example words typed in the year (100,000, 500,000, 1,000,000), books finished (1, 6, 12), days practiced (100, 200, 300). Progress shows on the challenges page and in Stats all year, with the date it ends and how far there is to go.
- **A text of the year:** one passage from the library, the same for everyone, typed as often as a person likes; their best run of the year is kept, and with accounts it has its own board that resets on 1 January.
- **Countdowns:** each of the four shows when it ends, in the person's own time, like the boards ([leaderboards](leaderboards.md), section 10).
- **Records:** cleared or not, kept for each year; an achievement for each yearly tier; a year's results stay readable after it ends. Missing a day never takes anything away.
- No account needed, the same with accounts on or off; with accounts, the yearly progress syncs.

Gates: `check-catalog` grows: the monthly and yearly picks are the same for everyone on a date and change on the right day in every time zone; yearly progress counts every kind of typing once.

## The work

Effort in working days for one person, including gates and copy.

### Phase 0. Make what exists true (3 days)

1. The challenge fixes 1 to 7 above.
2. The drill fixes: the three finger drills that use other fingers; duplicate words; "Tongue twisters" ordered or its description changed; `keys` that match the words.
3. Drills with characters a layout cannot type are marked on the page (done in the list controls, as "Suits my layout") and say so on the practice page.
4. `drillBests` and `challengeTries`, with sync and the storage migration.

### Phase 1. The generator (5 days)

1. `engine/catalog.js`: families, recipes, ids, aliases for the 110 old ids.
2. Positional key sets from the registry for all 31 layouts and the pad.
3. The practice-word generator (shared with the lessons plan, phase 3), with tests that its output is pronounceable and varied.
4. Text recipes for every family, seeded per run.
5. A gate, `check-catalog`: every recipe builds text on every layout it claims; positional drills use only their keys; no id is used twice; every old id resolves; counts on the pages equal the catalog's.

### Phase 2. Challenges (4 days)

1. The families and ladders as data; the challenge card in ladder form.
2. Daily and weekly challenges, seeded on the date.
3. Consistency goals in the runner and on the results card.
4. The achievement ladders for challenges, with the achievements plan's phase 3.

### Phase 3. Drills (5 days)

1. The positional families and the language families.
2. Done, best and last typed on the page and the results card.
3. "Your keys" from the skill table.
4. The achievement ladders for drills.

### Phase 4. Phones and the "For you" line (2 days)

1. The touch rule for positional drills, and the line that says it.
2. "For you" on both pages.

### Phase 5. Copy and the gates (2 days)

1. Every family's name and line to the [copy plan](copy.md); counts computed, never typed.
2. `check-mode-pages` (from 8 November) extended to the generated catalogs; `menu-coverage` changed from "every drill is two clicks away" to "every family and every old id is".

About 21 days in all, after the list controls already built.

## How we will know it is done

- Every challenge's card says exactly what its run does, and a gate holds them together.
- Every positional drill drills the keys it names on every supported layout.
- No drill or challenge text is the same twice in a row.
- A drill, a challenge and a ladder each show done, best and last played.
- The pages stay fast and calm with the full catalog: under 100 ms from a keystroke in the search to the new list, with 5,000 rows.
- Every old link still opens what it opened.

## Decisions for you

1. **Assists in a challenge.** Today a challenge can be cleared with assists on. Recommendation: a challenge turns the assists off for its run (as it already applies its own rules), and the card says so; a run with modifiers or flagged as suspect clears nothing.
2. **Tier names.** Recommendation: name each tier by its goal ("70 wpm"), and drop Bronze to Diamond for new ladders; the five existing tiers keep their names and achievements through the alias table.
3. **Daily and weekly challenges.** Recommendation: yes, the same for everyone by date, no server and no leaderboard; the ranked daily stays separate, with accounts on.
4. **How a drill is done.** Recommendation: one rule for all, 95% accuracy over at least 20 keys, no speed target. Stars can come later with the lessons' grading.
5. **Positional drills on other layouts.** Recommendation: today's ids open the version that follows the person's layout, so "Home row" on Dvorak drills Dvorak's home row. The QWERTY letters stay available as a filter for people learning QWERTY on another board.
6. **Languages.** Recommendation: pairs, groups and frequency bands in every language that has a 5,000-word list (17 today), the other 21 later; challenges use the person's chosen language list by default.
7. **The size of the catalogs.** Recommendation: about 540 challenges and 2,300 drills at first, as above. The pages are built for 5,000.
8. **Positional drills on phones.** Recommendation: left out of the list on a touch screen by default, with one line saying so and a way to show them.
9. **Zen.** Recommendation: take it out of the challenges; it is a mode, and any run "clears" it today.
10. **Achievements.** Recommendation: ladders per family and a few totals, as the achievements plan describes, not one achievement per challenge; the 21 existing ones stay, through the alias table where a challenge is renamed.
11. **XP.** Recommendation: no XP for clearing anything. XP stays a measure of skill, and a good drill raises it by making the person faster.
12. **The drill suggestions form** on /drills/. Recommendation: keep it, and turn a good suggestion into a recipe rather than a fixed list where it fits a family; the visitor's "Top right" drill stays as written.

## Quiet standard (added 14 November 2026)

Every page this plan adds meets the standard in [quiet.md](quiet.md), section 3: 44 px targets, no text under 12 px, labels only with the help in the guide behind an information button, at most two levels, one primary action, and the calm gate passed with no ceiling raised unless the owner says so. Ladders open their tiers in place, each a 44 px target; lists use the shared list bar with filters in one sheet; a note that something needs a computer is one line.
