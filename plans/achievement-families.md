# Achievement families (plans/achievements.md, phase 3)

The owner approved the board on December 9, 2026, with every recommendation on it:

- Eleven families: Speed, Accuracy, Endurance, Streaks and habits, Volume, Lessons and drills, Challenges, Library, Games, Exploration, and Special (one-off and hidden achievements that fit no measure). Lucide icons: gauge, crosshair, timer, flame, layers, graduation-cap, swords, book-open, gamepad-2, compass, sparkles.
- The page: the count, computed; "Next up", the three nearest goals with progress (a fixed list of first goals until something is earned); then the eleven family rows, closed until opened.
- A ladder is one card: tier marks (labeled dots for eight tiers or fewer, a segmented strip above that), the highest tier reached with its date ("Reached earlier" when no date was kept), the next tier named, and a bar. Singles follow as compact rows with a date or progress.
- Earned and not earned in words beside every mark. Hidden achievements not yet earned fold into one line with the count left.
- The results card: one line per tier climbed ("Speed, 70 wpm: a new tier").
- Groups show only as small words on each card; two levels, family and card.
- Sets (course stages, challenge kinds, firsts) fold into N-of-M cards in a later release.
- Leave room on the family row and the card for the ribbons to come; draw nothing for them now.

**Changed the same day (owner, on a phone):** "a clean less text heavy design." No "Not earned yet" on the page; counts as "4/15", not "4 of 15 tiers"; nothing on a card or row runs to two lines. A ladder card is three lines: name and "4/15"; the tier marks; "Next: 80 wpm" and "68/70". A single is one line: mark, name, and "3/10" when it counts. Dates and conditions move into a tooltip. Screen readers still hear the words in full. Names are shortened to fit at 390 px rather than cut.

The analysis of the catalog, ladder by ladder, follows.

# Achievement families: the analysis

Written for phase 3 of plans/achievements.md. Source: `ALL_ACHIEVEMENTS` in src/assets/js/engine/achievements.js, read by a script on 9 December 2026, and the display in src/assets/js/stats/achievements-view.js (Stats, Achievements). The ladder lists below are hand-sorted from the ids and descriptions; nothing here changes the catalog.

## The numbers

| | Accounts off | Accounts on |
|---|---|---|
| Achievements a new profile is shown (retired ones left out) | 506 | 513 |
| Groups today | 38 | 39 |
| Retired (shown only to a profile that holds them) | 28 | 28 |
| Hidden (flagged secret and not retired; 17 are flagged, one retired) | 16 | 16 |
| **Ladders** (same measure, rising threshold, 2 tiers or more) | **76** | **77** |
| Achievements inside ladders | 313 | 317 |
| Sets (distinct things to collect, N of M) | 8 | 8 |
| Achievements inside sets | 90 | 91 |
| **Single achievements** | **103** | **105** |

Ladder sizes (accounts off): 31 of 2 tiers, 7 of 10+ tiers, 12 of 5 to 9 tiers, 26 of 3 or 4 tiers. The longest is speed in a test, 26 tiers (20 to 200 wpm), which is the "twenty-six cards" of the plan. The next are the streak ladder (16 tiers), levels (15), runs (13), characters typed (11) and time typed (11).

Note: CLAUDE.md and the plan say about 507 achievements in 35 groups (514 and 36 with accounts). The catalog as it stands counts 506 in 38 (513 in 39). The 28 retired ids (the two retired games' groups, Word Stack and Word Snake, among them) are already left out of these counts, so retirement does not explain the gap; I did not trace which release moved the figures. The board uses the computed figures; no number on the board is typed.

## How many cards

| The Achievements page shows | Accounts off | Accounts on |
|---|---|---|
| Today: one row for every achievement, inside a group row | 506 rows in 38 groups | 513 rows in 39 groups |
| **With ladders folded** (a ladder is one card; sets stay rows) | **269 cards** | **273 cards** |
| With ladders and sets folded (a set is one card with N of M) | 187 cards | 190 cards |

Folding ladders alone takes the page from 506 to 269 cards (47 percent fewer). Folding sets as well takes it to 187. Recommendation: fold ladders in phase 3, and fold sets too, because the 28 course stages, the 13 challenge kinds and the 15 "first of each kind" rows are the longest runs of near-identical rows left. But a set card needs a different mark (a row of small pips, not tiers), so it is the first thing to cut if phase 3 must stay small. Open question 2 on the board.

On the page itself nothing opens until asked: the top level is eleven family rows, so a person sees eleven rows and the three nearest goals, where today they see 38 group rows.

## The families

Each existing group goes whole into one family (a group is never split), so a family is a list of the groups it holds. The icon is a Lucide name that exists in src/assets/img/icons/ (the site's set; the stats page also needs each name added to the `#stats-icons` template in src/stats.njk, and `compass` is the one new to that list).

| Family | Lucide icon | Groups held | Achievements | Ladders (tiers) | Sets (items) | Singles |
|---|---|---|---|---|---|---|
| Speed | `gauge` | Speed, Levels, Bests | 63 | 3 (47) | 2 (11) | 5 |
| Accuracy | `crosshair` | Accuracy, Consistency | 28 | 8 (23) | 0 (0) | 5 |
| Endurance | `timer` | Endurance | 13 | 3 (12) | 0 (0) | 1 |
| Streaks and habits | `flame` | Streaks, Rituals, Time of day, Recovery | 44 | 5 (28) | 1 (4) | 12 |
| Volume | `layers` | First steps, Volume, Time invested, Time | 40 | 5 (39) | 0 (0) | 1 |
| Lessons and drills | `graduation-cap` | Lessons, Course stages, Drills, Practice | 60 (61 with accounts) | 4 (20) | 2 (36) | 4 |
| Challenges | `swords` | Challenges | 59 | 8 (33) | 2 (24) | 2 |
| Library | `book-open` | Library, Mastery, Collections and pins | 39 | 11 (32) | 0 (0) | 7 |
| Games | `gamepad-2` | Games, Catch the Word, Typing Race, Boss Battle, Punctuation Storm, Star Shooter, Typing Golf, Skyline Guard, Ciphers | 65 (71 with accounts) | 13 (34) | 0 (0) | 31 (33 with accounts) |
| Exploration | `compass` | Modes, Variety, Kinds of typing, More modes, Languages and layouts, Rules and modifiers | 75 | 16 (45) | 1 (15) | 15 |
| Special | `sparkles` | Special | 20 | 0 (0) | 0 (0) | 20 |

Eleven families: the ten of the plan (speed, accuracy, endurance, streaks, volume, lessons, challenges, library, games, exploration) and one the catalog needs, **Special**, for the one-off and hidden achievements that belong to no measure (15 of its 20 are hidden). Notes on the moves:

- **Streaks and habits** takes Rituals (days, weeks and months practiced), Time of day and Recovery, because all of them are about showing up. Its id stays "streaks".
- **Volume** takes First steps, Volume, Time invested and Time: everything that is a running total of runs, characters or hours, so the three duplicate ladders collapse into one (below). **Endurance** is then the single long run only (13 achievements). Alternative: move the "time typed" ladder to Endurance; recommended against, since a person reads "Endurance" as one sitting.
- **Lessons and drills** takes Drills and Practice (missed words) beside Lessons and Course stages. A separate "Drills" family would hold 17 achievements.
- **Library** takes Mastery (quotes, idioms, poems, parables, dictionary) and Collections and pins.
- **Games** takes Ranked (with accounts), and the two retired games' groups for a profile that holds one.
- **Exploration** takes the six groups about trying things: Modes, Variety, Kinds of typing, More modes, Languages and layouts, Rules and modifiers.
- **Accuracy** takes Consistency. **Speed** takes Levels (a level is a measured speed) and Bests.
- Inside a family, each group's name is a plain label above its cards, not a second level to open. Two levels at most (plans/quiet.md): the family, then its cards.

## Duplicates the ladders expose (for phase 5, not for the board)

A ladder that merges two older series shows tiers with the same threshold. They fold into one tier on the card; the second id stays in the catalog and is earned with the first.

- Books begun: `books-5` (Five-book shelf) and `library-bookworm` both mean five books.
- Lessons: `lesson-all` ("Clear 80 lessons", named Curriculum complete) sits between 50 and 100 in the ladder, while `lesson-500` is "all 501 lessons". The name and the count disagree.
- Speed: the 5-wpm series (35, 45, 55 ...) and the 10-wpm series interleave into one 26-tier ladder; "Above average" is the name of both 60 and 85.
- Characters typed: `vol-*` and `chars-*` are one ladder; the ids that said the same thing (`first-1k-chars`, `ten-k-chars`, `hundred-k-chars`, `million-chars`, two "five/ten million") are already retired.
- Consistency in runs and "Steady runs in a row" are two-tier ladders on different axes (percent, then run count); they stay separate.

## Ladders and sets, by family

Tiers are listed in order. "(account)" means only in the build with accounts. Each ladder has one measure, which the card's progress bar counts.

### Speed  (`gauge`)

- **Ladder, Speed in a test** (26 tiers, in Speed): wpm-20, wpm-25, wpm-30, wpm-35, wpm-40, wpm-45, wpm-50, wpm-55, wpm-60, wpm-65, wpm-70, wpm-75, wpm-80, wpm-85, wpm-90, wpm-95, wpm-100, wpm-110, wpm-120, wpm-130, wpm-140, wpm-150, wpm-160, wpm-170, wpm-180, wpm-200
- **Ladder, Speed held over a long run** (6 tiers, in Speed): sustain-40-1000, sustain-60-500, sustain-80-500, sustain-100-1000, sustain-120-2000, sustain-140-2000
- **Ladder, Level** (15 tiers, in Levels): level-3, level-5, level-7, level-9, level-11, level-13, level-15, level-17, level-19, level-21, level-23, level-25, level-27, level-31, level-35
- **Set, Best at each test length** (6 items): pr-time-15, pr-time-30, pr-time-60, pr-time-120, pr-time-300, all-time-prs
- **Set, Best at each word count** (5 items): pr-words-10, pr-words-25, pr-words-50, pr-words-100, all-word-prs
- **Singles** (5): speed-300-chars, pr-quote, pr-dialogue, bests-10, quote-bests-10

### Accuracy  (`crosshair`)

- **Ladder, Best accuracy** (6 tiers, in Accuracy): acc-90, acc-95, acc-98, acc-99, acc-995, acc-100
- **Ladder, Perfect run, by length** (2 tiers, in Accuracy): acc-100-marathon, acc-100-1000
- **Ladder, Speed at 100% accuracy** (5 tiers, in Accuracy): clean-40-100, clean-60-100, clean-80-100, clean-100-100, clean-120-100
- **Ladder, Speed at 99% accuracy** (2 tiers, in Accuracy): clean-90-99, clean-120-99
- **Ladder, Perfect runs** (2 tiers, in Accuracy): acc100-runs-10, acc100-runs-50
- **Ladder, Steady runs in a row** (2 tiers, in Accuracy): acc95-row-10, acc98-row-10
- **Ladder, Consistency** (2 tiers, in Consistency): consistency-90, consistency-95
- **Ladder, Consistency at speed** (2 tiers, in Consistency): cons-85-60, cons-90-80
- **Singles** (5): acc-99-medium, acc-99-5, no-backspace-100, cons-80-500, cons-85-runs-10

### Endurance  (`timer`)

- **Ladder, Length of one run** (5 tiers, in Endurance): endurance-5, endurance-10, endurance-15, endurance-30, endurance-60
- **Ladder, An endurance run to its end** (5 tiers, in Endurance): endurance-run-30, endurance-run-60, endurance-run-120, endurance-run-240, endurance-run-480
- **Ladder, Speed over half an hour** (2 tiers, in Endurance): endurance-40-30, endurance-80-30
- **Singles** (1): endurance-60-60

### Streaks and habits  (`flame`)

- **Ladder, Days in a row** (16 tiers, in Streaks): streak-2, streak-3, streak-5, streak-7, streak-10, streak-14, streak-21, streak-30, streak-45, streak-60, streak-90, streak-100, streak-180, streak-250, streak-365, streak-500
- **Ladder, Days practiced** (6 tiers, in Rituals): days-10, days-30, days-100, days-250, days-500, days-1000
- **Ladder, Weeks practiced** (2 tiers, in Rituals): weeks-10, weeks-52
- **Ladder, Hours of the day** (2 tiers, in Time of day): hours-12-of-day, hours-24-of-day
- **Ladder, Back after a break** (2 tiers, in Recovery): return-30, return-90
- **Set, A habit in each part of the day** (4 items): runs-morning-50, runs-afternoon-50, runs-evening-50, runs-night-50
- **Singles** (12): recover-bad-session, early-bird, night-owl, lunch-break, weekend-warrior, time-day-weekend, monday-morning, from-the-pit, streak-rebuilt, weekdays-all, weekends-10, months-12

### Volume  (`layers`)

- **Ladder, Runs** (13 tiers, in First steps and Volume): first-session, sessions-5, sessions-10, sessions-25, sessions-50, sessions-100, sessions-200, sessions-250, sessions-500, sessions-1000, sessions-2000, sessions-5000, sessions-10000
- **Ladder, Characters typed** (11 tiers, in Volume and First steps): vol-1k, vol-10k, fifty-k-chars, vol-100k, half-million-chars, vol-1m, chars-2m, chars-5m, chars-10m, chars-25m, chars-50m
- **Ladder, Time typed** (11 tiers, in Time invested and Time and Volume): time-30min, time-1h, time-2h, time-5h, hours-10, time-25h, hours-50, time-100h, time-250h, time-500h, time-1000h
- **Ladder, Time in one day** (2 tiers, in Time): day-hour, day-3h
- **Ladder, Runs in one day** (2 tiers, in Time): day-runs-25, day-runs-100
- **Singles** (1): day-chars-50k

### Lessons and drills  (`graduation-cap`)

- **Ladder, Lessons cleared** (10 tiers, in Lessons): lesson-first, lesson-3-passed, lesson-10-passed, lesson-half, lesson-25-passed, lesson-50, lesson-all, lesson-100, lesson-250, lesson-500
- **Ladder, Speed in a lesson** (3 tiers, in Lessons): lesson-wpm-40, lesson-wpm-60, lesson-wpm-80
- **Ladder, Different drills** (5 tiers, in Drills): drills-10, drills-25, drills-50, drills-100, drills-250
- **Ladder, Missed-word runs** (2 tiers, in Practice): missed-drill-1, missed-drill-25
- **Set, Course stages** (29 items): lesson-stage-1, course-stage-2, course-stage-3, course-stage-4, course-stage-5, course-stage-6, course-stage-7, course-stage-8, course-stage-9, course-stage-10, course-stage-11, course-stage-12, course-stage-13, course-stage-14, course-stage-15, course-stage-16, course-stage-17, course-stage-18, course-stage-19, course-stage-20, course-stage-21, course-stage-22, course-stage-23, course-stage-24, course-stage-25, course-stage-26, course-stage-27, course-stage-28, course-stage-29
- **Set, Kinds of drill** (7 items): drill-places, drill-pairs, drill-yours, drill-bands, drill-numbers, drill-symbols, drill-code
- **Singles** (4, 1 hidden): lesson-graduate, missed-curated, missed-cleared (hidden), lesson-foundation

### Challenges  (`swords`)

- **Ladder, Challenges beaten** (8 tiers, in Challenges): challenge-first, challenge-five, challenge-10, challenge-all, challenge-50, challenge-100, challenge-250, challenge-500
- **Ladder, Dailies in a row** (5 tiers, in Challenges): daily-3, daily-7, daily-14, daily-30, daily-100
- **Ladder, Months' goals** (3 tiers, in Challenges): monthly-1, monthly-6, monthly-12
- **Ladder, Weeklies** (3 tiers, in Challenges): weekly-4, weekly-12, weekly-52
- **Ladder, Words in a year** (3 tiers, in Challenges): year-words-100k, year-words-500k, year-words-1m
- **Ladder, Hours in a year** (3 tiers, in Challenges): year-hours-25, year-hours-100, year-hours-250
- **Ladder, Days in a year** (3 tiers, in Challenges): year-days-100, year-days-200, year-days-300
- **Ladder, Speed tiers** (5 tiers, in Challenges): tier-bronze, tier-silver, tier-gold, tier-platinum, tier-diamond
- **Set, A first tier in each kind of challenge** (13 items): challenge-family-speed, challenge-family-distance, challenge-family-accuracy, challenge-family-endurance, challenge-family-consistency, challenge-family-nofix, challenge-family-stop, challenge-family-second, challenge-family-language, challenge-family-code, challenge-family-marks, challenge-family-texts, challenge-family-yours
- **Set, The ten original challenges** (11 items): challenge-perfect-100, challenge-precision-50, challenge-stop-error, challenge-no-backspace, challenge-hour, challenge-1000-words, challenge-lightning, challenge-alphabet, challenge-poetry, challenge-speech, challenges-all-classic
- **Singles** (2): challenges-all-tiers, dailies-50

### Library  (`book-open`)

- **Ladder, Books begun** (6 tiers, in Mastery and Library): books-1, books-5, library-bookworm, library-books-10, library-books-25, library-books-50
- **Ladder, Characters from the library** (3 tiers, in Library): library-chars-10k, library-chars-50k, library-chars-200k
- **Ladder, Paragraphs from the library** (3 tiers, in Library): library-paragraphs-100, library-paragraphs-500, library-paragraphs-2000
- **Ladder, Paragraphs in one book** (2 tiers, in Library): library-book-100, library-book-500
- **Ladder, Quotes completed** (4 tiers, in Mastery): quote-25, quote-100, quote-250, quote-500
- **Ladder, Idioms completed** (3 tiers, in Mastery): idiom-25, idiom-100, idiom-250
- **Ladder, Poems completed** (3 tiers, in Mastery): poem-10, poem-25, poem-50
- **Ladder, Parables completed** (2 tiers, in Mastery): parable-10, parable-50
- **Ladder, Dictionary entries** (2 tiers, in Mastery): dictionary-25, dictionary-100
- **Ladder, Collections** (2 tiers, in Collections and pins): collection-first, collections-5
- **Ladder, Pins** (2 tiers, in Collections and pins): pin-first, pins-5
- **Singles** (7): quote-collector, library-first-paragraph, library-first-chapter, library-chapters-10, dialogue-10, collection-25, collection-kinds

### Games  (`gamepad-2`)

- **Ladder, Rounds of the games** (4 tiers, in Games): game-first-round, games-rounds-10, games-rounds-50, games-rounds-250
- **Ladder, Days of games** (2 tiers, in Games): games-days-7, games-days-30
- **Ladder, Time in the games** (2 tiers, in Games): games-hour, games-10h
- **Ladder, Words in one round of Catch the Word** (2 tiers, in Catch the Word): game-catch-50, catch-100
- **Ladder, Words in a row, Catch the Word** (2 tiers, in Catch the Word): game-catch-25, catch-combo-50
- **Ladder, Ghosts beaten, Typing Race** (5 tiers, in Typing Race): race-40, game-race-60, race-80, game-race-100, race-120
- **Ladder, Races won** (2 tiers, in Typing Race): race-wins-10, race-wins-50
- **Ladder, Bosses defeated** (3 tiers, in Boss Battle): boss-first, boss-three, game-boss-win
- **Ladder, Hard gauntlets** (2 tiers, in Boss Battle): game-boss-hard, boss-hard-5
- **Ladder, Fragments in one round, Punctuation Storm** (3 tiers, in Punctuation Storm): storm-15, game-storm-30, storm-60
- **Ladder, Asteroids in one round, Star Shooter** (3 tiers, in Star Shooter): stars-20, game-stars-40, stars-80
- **Ladder, Holes at par, Typing Golf** (2 tiers, in Typing Golf): golf-par-5, game-golf-clean
- **Ladder, Words in one round, Skyline Guard** (2 tiers, in Skyline Guard): skyline-20, skyline-80
- **Ladder, Ranked runs** (4 tiers, in Ranked): ranked-1, ranked-10, ranked-50, ranked-100 (account)
- **Singles** (33): ranked-clean (account), ranked-80 (account), games-every-game, games-every-mode, catch-rounds-25, catch-sprint-40, catch-defuse-30, catch-total-1000, catch-all-modes, race-best, race-rounds-25, boss-wins-5, boss-combo-30, boss-rounds-25, storm-prose-30, storm-code-30, storm-combo-25, storm-total-500, storm-all-modes, stars-sprint-50, stars-survival-60, stars-combo-30, stars-total-1000, stars-all-modes, golf-total-100, golf-all-modes, skyline-sprint-60, skyline-combo-30, skyline-total-1000, skyline-all-modes, ciphers-sprint-4, ciphers-total-50, ciphers-all-modes

### Exploration  (`compass`)

- **Ladder, Speed on a code list** (2 tiers, in Modes): code-mode-50, code-mode-80
- **Ladder, Modes tried** (3 tiers, in Variety): modes-5, variety-modes, modes-all
- **Ladder, Word lists practiced** (4 tiers, in Variety): variety-langs-3, variety-langs-5, variety-langs, variety-langs-20
- **Ladder, Kinds of typing** (2 tiers, in Kinds of typing): kinds-10, kinds-20
- **Ladder, Dictations** (2 tiers, in Kinds of typing): kind-dictation, dictation-25
- **Ladder, More modes: proverb** (3 tiers, in More modes): puzzle-proverb-1, puzzle-proverb-25, puzzle-proverb-best
- **Ladder, More modes: riddle** (3 tiers, in More modes): puzzle-riddle-1, puzzle-riddle-25, puzzle-riddle-best
- **Ladder, More modes: numbers** (3 tiers, in More modes): puzzle-numbers-1, puzzle-numbers-25, puzzle-numbers-best
- **Ladder, More modes: morse** (3 tiers, in More modes): puzzle-morse-1, puzzle-morse-25, puzzle-morse-best
- **Ladder, More modes: blank** (3 tiers, in More modes): puzzle-blank-1, puzzle-blank-25, puzzle-blank-best
- **Ladder, More modes: math** (3 tiers, in More modes): puzzle-math-1, puzzle-math-25, puzzle-math-best
- **Ladder, Languages** (4 tiers, in Languages and layouts): lang-2, lang-3, lang-5, lang-10
- **Ladder, Programming languages** (2 tiers, in Languages and layouts): code-3, code-10
- **Ladder, Keyboard layouts** (2 tiers, in Languages and layouts): layout-2, layout-3
- **Ladder, Rules** (3 tiers, in Rules and modifiers): rule-strict, rule-expert, rule-master
- **Ladder, Test modifiers** (3 tiers, in Rules and modifiers): mods-1, mods-5, mods-15
- **Set, A first of each kind** (15 items): kind-poem, kind-idiom, kind-parable, kind-speech, kind-song, kind-selftalk, kind-fact, kind-rhyme, kind-twister, kind-wikipedia, kind-letters, kind-dialogue, kind-dictionary, kind-adaptive, kind-drill
- **Singles** (15): polyglot, numbers-master, punctuation-master, zen-1k, variety-drills-half, variety-fingers, authors-5, dictation-both, puzzle-all, script-cyrillic, script-greek, lang-rtl, touch-run, master-60, extras-both

### Special  (`sparkles`)

- **Singles** (20, 15 hidden): comeback, custom-text, library-reader, speed-and-acc, epic-quote, fox-pangram (hidden), no-mistakes (hidden), alphabet-word (hidden), easter-fox (hidden), easter-pangram-2 (hidden), easter-100-on-fox (hidden), easter-leetspeak (hidden), easter-call-me-ishmael (hidden), easter-zen-master (hidden), easter-no-mistakes-1k (hidden), easter-three-in-row (hidden), easter-leap (hidden), easter-pi (hidden), easter-newyear (hidden), easter-friday-13 (hidden)

## Where each group goes, in one line

- **Speed**: Speed, Levels, Bests
- **Accuracy**: Accuracy, Consistency
- **Endurance**: Endurance
- **Streaks and habits**: Streaks, Rituals, Time of day, Recovery
- **Volume**: First steps, Volume, Time invested, Time
- **Lessons and drills**: Lessons, Course stages, Drills, Practice
- **Challenges**: Challenges
- **Library**: Library, Mastery, Collections and pins
- **Games**: Games, Catch the Word, Typing Race, Boss Battle, Punctuation Storm, Star Shooter, Typing Golf, Skyline Guard, Ciphers, Ranked, Word Stack, Word Snake
- **Exploration**: Modes, Variety, Kinds of typing, More modes, Languages and layouts, Rules and modifiers
- **Special**: Special

## What a ladder card needs from the code (phase 3, for the build)

- A ladder is data, not a guess from ids: a table in engine/achievements.js (or beside it) that lists, for each ladder, its tiers in order, the unit, and the figure that measures it. `ladderOf()` in stats/achievements-view.js already does this for six measures (wpm, runs, streak, level, characters, hours) by reading ids with patterns; the other 70 ladders need the table, and the table lets `check-achievements` prove every id sits in exactly one ladder, set or single.
- The measures that already have a figure in the profile: wpm, runs, characters, hours, streak, level, days, weeks. The rest (daily challenges in a row, library paragraphs, drills, game totals) are read from the same fields their own tests read; each tier's progress is "how far toward the next tier", with no new data kept.
- Dates: `achievementDates` already exists (phase 1). A ladder card shows the date of its highest earned tier. Tiers earned "before dates were kept" say "Earned earlier" with no date.
- Hidden ones: 16 are flagged secret and the display today shows them with conditions (nothing reads the flag). The page must hide name and condition until earned.
