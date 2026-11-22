# Achievements audit, November 22, 2026

The owner's report of November 22, 2026: a Star Shooter round's card (a new personal best, 2,510 points) listed 17 new achievements, nearly all about tests: Five-day streak, Ten days of practice, Day and night, Twenty-five runs in a day, Level 7, Level 11, Level 15, 15-second best, Two-minute best, 10-word best, Quote best, Ten setups, A lesson at 40 wpm, A lesson at 60 wpm, Ten kinds of typing, A first pin, and First volley. This note is the audit that followed: why, what changed, and each of the 534 achievements against its sentence.

## Why the card listed them

1. **The catalog grew, and its new achievements had no `requires`.** `evaluate()` celebrates every achievement that newly passes, unless the achievement has a `requires(run)` hook that the run must meet. The catalog of November 22 added 269 achievements, and most of those about the history (streaks, days, hours, levels, bests, lessons, kinds, pins) had no hook. So the first run or round after the release found everything the stored history already proved, and celebrated all of it at once, on whatever card came next. A game's round is judged by `recheckAchievements({ game, mode })` (games/shell.js), and the owner's next card was a Star Shooter round's. Reproduced in Node with a profile like the owner's: the round celebrated 19 achievements, 18 of them with no `requires`, and only First volley about the game.
2. **Nothing kept a game's round to the games.** The round's own data never fed a test's achievement: games/shell.js writes `gameStats` and the day's `games`, `gameMs` and `gameChars`, never `sessions`, `lifetime`, `hourly`, `testBests`, `lessonBests` or the level. The levels, bests and lessons on the card were the person's own, from tests. But the evaluator had no rule that a round may only celebrate the games', so whatever was newly true was put on the round's card.
3. **The same was true between runs.** An achievement earned by something that is not a run (a pin, a collection) was celebrated on the next run's or round's card.

## What changed

- `passing(profile)` (engine/achievements.js) reads what a profile proves, and does not yet hold, just before a run or a round is saved. `evaluate(profile, run, before)` adds those quietly, dates them, and returns them as `quiet`; only what this run or round made true is `earned`, to celebrate. The practice page reads `before` as the run ends, before it writes a book's paragraphs, a piece typed to its end, or an endurance or More modes best, and hands it to `recordSession`; games/shell.js reads it inside the save of the round.
- A game's round celebrates only the games' achievements (`requires: fromGame`) and the month's goal and the year's ladders (`games: true`), which count game rounds by design (engine/periodic.js). Anything else found true at a round's end is added quietly.
- The card gives the quiet ones one line: "You had already earned 12 achievements. See them in Achievements.", with Achievements a link to them on Stats (`quietLine`, `quietHtml`), on a game's card and on the practice page's.
- The fixes to single achievements below.
- Gates (`npm run achievements`): N, each achievement at its threshold and one step short (scripts/lib/achievement-thresholds.mjs); O, a round lists only the games' it earned; P, a run's history is added quietly, its own records celebrated; Q, the achievements judged on the run being saved; R, in a browser, a Star Shooter round on a long history.

## Findings

534 achievements: 389 right (the 10 of Word Stack and Word Snake among them, retired with their games in release 127); 127 fixed (33 on their own, 44 only in leaving flagged runs out of what they read, 50 by the owner's decisions below); 18 retired by decision 1, each the twin of one kept. Every group still offers two or more, in both builds.

### The owner's decisions, November 22, 2026

The audit asked five questions. The owner answered "go", and made one change (decision 6).

1. **Pairs with one condition: retire one of each, keeping the clearer name.** Retired ones stay with anyone who earned them, as the retired games' do; they are never earned anew, and Stats shows one only to a profile that holds it (`retired: true`, with `sameAs` naming the one kept). For the four endurance pairs the older ids were kept, since they measure a run as long as it took and fall back to a timed test's length for a run from before that was kept; their twins read only the time kept.

| Retired | Kept |
| --- | --- |
| First thousand (`first-1k-chars`, First steps) | 1,000 characters typed (`vol-1k`, Volume) |
| Ten thousand (`ten-k-chars`, First steps) | 10,000 characters typed (`vol-10k`, Volume) |
| Six-figure typist (`hundred-k-chars`, First steps) | 100,000 characters typed (`vol-100k`, Volume) |
| Millionaire (`million-chars`, First steps) | A million characters typed (`vol-1m`, Volume) |
| Five million (`five-million-chars`, Volume) | Five million characters (`chars-5m`, Volume) |
| Ten million (`ten-million-chars`, Volume) | Ten million characters (`chars-10m`, Volume) |
| Ten hours (`time-10h`, Time invested) | Ten hours typed (`hours-10`, Volume) |
| Fifty hours (`time-50h`, Time invested) | Fifty hours typed (`hours-50`, Volume) |
| Hundred hours (`hours-100`, Volume) | One hundred hours (`time-100h`, Time) |
| Spotless marathon (`acc-100-long`, Accuracy) | Spotless long run (`acc-100-marathon`, Accuracy) |
| Mode explorer (`five-modes`, Modes) | Five modes (`modes-5`, Variety) |
| Polyglot starter (`langs-3`, Variety) | Multi-list (`variety-langs-3`, Variety) |
| Five-minute push (`endurance-5min`, Endurance) | Five-minute mile (`endurance-5`, Endurance) |
| Fifteen-minute push (`endurance-15min`, Endurance) | Quarter hour (`endurance-15`, Endurance) |
| Half-hour push (`endurance-30min`, Endurance) | Half an hour in one run (`endurance-30`, Endurance) |
| Hour-long push (`endurance-60min`, Endurance) | Hour of typing (`endurance-60`, Endurance) |
| Halfway there (`lesson-50-passed`, Lessons) | First fifty (`lesson-50`, Lessons) |
| Full alphabet (`easter-alphabet`, Special) | Quick brown fox (`fox-pangram`, Special) |

2. **Flagged runs: leave them out of the lifetime totals too.** A flagged run adds nothing to the lifetime runs, characters, time or runs finished (engine/session-recorder.js), so it is out of Stats' totals and of every achievement that reads them. It stays in history, marked. Stats says, under Totals: "Runs flagged as faster than a person types are not counted here." Runs flagged before this change were already added to the totals and stay there, since a profile that syncs would take them back from the account's copy.
3. **Monthly and yearly goals keep counting game rounds,** and say so: the month's goal reads "Type 50,000 words in runs or games", "Type or play for 10 hours" or "Type or play on 20 days" (engine/periodic.js, goalText), and the year's achievements "Type 100,000 words in runs or games in one calendar year", "Type or play for 25 hours in one calendar year" and "Type or play on 100 days in one calendar year".
4. **Alphabet achievements.** Quick brown fox asks for a pangram of the site's list (src/data/pangrams.json, ten of them, copied into `PANGRAMS` and held in step by the gate) typed whole, with no error in the run. Full alphabet had Quick brown fox's old condition, so it is retired with the pairs of decision 1. Whole alphabet is kept, made distinct by a clear rule: the alphabet itself, a to z in a row, spaces allowed.
5. **Curator tells authors apart by full name** (engine/quote-authors.js, written from src/data/quotes.json by scripts/build-quote-authors.mjs; the gate fails when it is stale).
6. **The owner's change: the flag limit is 285 wpm, up from 250.** One constant, `FLAG_WPM` in engine/limits.js, read by the run flag (engine/typing-engine.js), the boards' replay check (engine/verify.js, which the account service bundles), the boards' refusal, Stats' notes and the guide (`site.flagWpm`). The account service needs `npx wrangler deploy` (TODO.md). The ranked texts of the 2-, 5- and 10-minute time boards were sized for 250 wpm and were not changed, since every entry replays against them; TODO.md asks the owner about it.

Notes, not questions: the achievements that read the runs (rather than the totals) read the last 1,000 kept (SESSIONS_CAP), as they always have; library characters and Drill explorer now do too. Level N is any track's highest level, keyboard or touch, any alphabet: level N is `5 × (N - 1)` wpm (engine/skill.js), as every sentence says.

## Each achievement

Condition is what the code tests, as the gate's table builds it (at it, it unlocks; one step short, it does not).

### First steps

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `first-session` | **First keystroke**. Complete your first run. | runs in all (lifetime.sessions) 1 or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `first-1k-chars` | **First thousand**. Type 1,000 characters total. (retired) | characters typed in all (lifetime.chars) 1,000 or more | retired: Retired (the owner's decision 1): the same condition as 1,000 characters typed (`vol-1k`), which is kept. Whoever earned it keeps it. The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `ten-k-chars` | **Ten thousand**. Type 10,000 characters total. (retired) | characters typed in all (lifetime.chars) 10,000 or more | retired: Retired (the owner's decision 1): the same condition as 10,000 characters typed (`vol-10k`), which is kept. Whoever earned it keeps it. The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `fifty-k-chars` | **Fifty thousand**. Type 50,000 characters total. | characters typed in all (lifetime.chars) 50,000 or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `hundred-k-chars` | **Six-figure typist**. Type 100,000 characters total. (retired) | characters typed in all (lifetime.chars) 100,000 or more | retired: Retired (the owner's decision 1): the same condition as 100,000 characters typed (`vol-100k`), which is kept. Whoever earned it keeps it. The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `half-million-chars` | **Half a million**. Type 500,000 characters total. | characters typed in all (lifetime.chars) 500,000 or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `million-chars` | **Millionaire**. Type 1,000,000 characters total. (retired) | characters typed in all (lifetime.chars) 1,000,000 or more | retired: Retired (the owner's decision 1): the same condition as A million characters typed (`vol-1m`), which is kept. Whoever earned it keeps it. The owner's decision 2: the lifetime totals it reads leave a flagged run out. |

### Speed

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `wpm-20` | **Above water**. Hit 20 wpm in a test. | fastest counted test (lifetime.bestTestWpm) 20 wpm or more | right |
| `wpm-30` | **Crossing 30**. Hit 30 wpm in a test. | fastest counted test (lifetime.bestTestWpm) 30 wpm or more | right |
| `wpm-40` | **Faster than handwriting**. Hit 40 wpm in a test. | fastest counted test (lifetime.bestTestWpm) 40 wpm or more | right |
| `wpm-50` | **50 wpm**. Hit 50 wpm in a test. | fastest counted test (lifetime.bestTestWpm) 50 wpm or more | right |
| `wpm-60` | **Above average**. Hit 60 wpm: comfortable typing. | fastest counted test (lifetime.bestTestWpm) 60 wpm or more | right |
| `wpm-70` | **70 wpm**. Hit 70 wpm in a test. | fastest counted test (lifetime.bestTestWpm) 70 wpm or more | right |
| `wpm-80` | **80 wpm**. Hit 80 wpm: a professional pace. | fastest counted test (lifetime.bestTestWpm) 80 wpm or more | right |
| `wpm-90` | **90 wpm**. Hit 90 wpm in a test. | fastest counted test (lifetime.bestTestWpm) 90 wpm or more | right |
| `wpm-100` | **Triple digits**. Hit 100 wpm in a test. | fastest counted test (lifetime.bestTestWpm) 100 wpm or more | right |
| `wpm-120` | **120 wpm**. Hit 120 wpm in a test. Welcome to the upper deck. | fastest counted test (lifetime.bestTestWpm) 120 wpm or more | fixed: The sentence said "Sustained 120 wpm" of what is any test at 120 wpm. The sentence says so. |
| `wpm-140` | **Sonic speed**. Hit 140 wpm. Few people get here. | fastest counted test (lifetime.bestTestWpm) 140 wpm or more | right |
| `wpm-160` | **Lightning**. Hit 160 wpm. Almost no one gets here. | fastest counted test (lifetime.bestTestWpm) 160 wpm or more | right |
| `wpm-35` | **Climbing: 35 wpm**. Hit 35 wpm in a test. | fastest counted test (lifetime.bestTestWpm) 35 wpm or more | right |
| `wpm-45` | **Building speed: 45 wpm**. Hit 45 wpm in a test. | fastest counted test (lifetime.bestTestWpm) 45 wpm or more | right |
| `wpm-55` | **Cruising: 55 wpm**. Hit 55 wpm in a test. | fastest counted test (lifetime.bestTestWpm) 55 wpm or more | right |
| `wpm-65` | **Highway: 65 wpm**. Hit 65 wpm in a test. | fastest counted test (lifetime.bestTestWpm) 65 wpm or more | right |
| `wpm-75` | **Sprint: 75 wpm**. Hit 75 wpm in a test. | fastest counted test (lifetime.bestTestWpm) 75 wpm or more | right |
| `wpm-85` | **Above average: 85 wpm**. Hit 85 wpm in a test. | fastest counted test (lifetime.bestTestWpm) 85 wpm or more | right |
| `wpm-95` | **Fast: 95 wpm**. Hit 95 wpm in a test. | fastest counted test (lifetime.bestTestWpm) 95 wpm or more | right |
| `wpm-110` | **Very fast: 110 wpm**. Hit 110 wpm in a test. | fastest counted test (lifetime.bestTestWpm) 110 wpm or more | right |
| `wpm-130` | **Racing: 130 wpm**. Hit 130 wpm in a test. | fastest counted test (lifetime.bestTestWpm) 130 wpm or more | right |
| `wpm-150` | **Inhuman: 150 wpm**. Hit 150 wpm in a test. | fastest counted test (lifetime.bestTestWpm) 150 wpm or more | right |
| `speed-300-chars` | **Sprint demon**. Reach 100 wpm in a run of 300 characters or more. | a fair run (no early end, pause or modifier) at 100 wpm or more of 300 characters or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `wpm-25` | **25 wpm**. Hit 25 wpm. | fastest counted test (lifetime.bestTestWpm) 25 wpm or more | right |
| `wpm-170` | **Mach 1**. Hit 170 wpm. Almost too fast to read. | fastest counted test (lifetime.bestTestWpm) 170 wpm or more | right |
| `wpm-180` | **180 wpm**. Hit 180 wpm. Record-book territory. | fastest counted test (lifetime.bestTestWpm) 180 wpm or more | right |
| `wpm-200` | **200 wpm**. Hit 200 wpm. The ceiling. | fastest counted test (lifetime.bestTestWpm) 200 wpm or more | right |
| `sustain-60-500` | **Sustained 60**. Reach 60 wpm in a run of 500 characters or more. | a fair run (no early end, pause or modifier) at 60 wpm or more of 500 characters or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `sustain-80-500` | **Sustained 80**. Reach 80 wpm in a run of 500 characters or more. | a fair run (no early end, pause or modifier) at 80 wpm or more of 500 characters or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `sustain-100-1000` | **Sustained 100**. Reach 100 wpm in a run of 1,000 characters or more. | a fair run (no early end, pause or modifier) at 100 wpm or more of 1000 characters or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `sustain-120-2000` | **Sustained 120**. Reach 120 wpm in a run of 2,000 characters or more. | a fair run (no early end, pause or modifier) at 120 wpm or more of 2000 characters or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `sustain-40-1000` | **Sustained 40**. Reach 40 wpm in a run of 1,000 characters or more. | a fair run (no early end, pause or modifier) at 40 wpm or more of 1000 characters or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `sustain-140-2000` | **Sustained 140**. Reach 140 wpm in a run of 2,000 characters or more. | a fair run (no early end, pause or modifier) at 140 wpm or more of 2000 characters or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |

### Accuracy

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `acc-90` | **Reliable**. Reach 90% accuracy in any run. | a run at 90% accuracy or more | right |
| `acc-95` | **Steady hand**. Reach 95% accuracy in any run. | a run at 95% accuracy or more | right |
| `acc-98` | **Surgical**. Reach 98% accuracy in any run. | a run at 98% accuracy or more | right |
| `acc-100` | **Perfect run**. Finish a run at 100% accuracy. | a run at 100% accuracy or more | right |
| `acc-100-long` | **Spotless marathon**. Finish a run of 100 words or more at 100% accuracy. (retired) | a run at 100% accuracy of 500 characters or more | retired: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. Retired (the owner's decision 1): the same condition as Spotless long run (`acc-100-marathon`), which is kept. Whoever earned it keeps it. |
| `acc-99` | **Three-nines: 99%**. Finish a run at 99% accuracy or better. | a run at 99% accuracy or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `acc-995` | **Surgical: 99.5%**. Finish a run at 99.5% accuracy or better. | a run at 99.5% accuracy or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `acc-99-medium` | **Steady at 99**. Reach 99% accuracy in a run of 200 characters or more. | a run at 99% accuracy of 200 characters or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `acc-100-1000` | **Spotless thousand**. Reach 100% accuracy in a run of 1,000 characters or more. | a run at 100% accuracy of 1000 characters or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `acc-99-5` | **Razor-sharp**. Reach 99.5% accuracy in a run of 50 words or more. | a run at 99.5% accuracy of 250 characters or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `acc-100-marathon` | **Spotless long run**. Reach 100% accuracy in a run of 500 characters or more. | a run at 100% accuracy of 500 characters or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. Kept (the owner's decision 1); its twin is retired. |
| `no-backspace-100` | **First take**. Finish a run of 100 characters or more without pressing Backspace. | the run being saved: 100 characters or more, and no Backspace in its keystroke log | fixed: It read `backspaces` on a run, which no run keeps, and `(s.backspaces \|\| 0) === 0` made every run of 100 characters earn it, Backspace or not. The presses of Backspace are counted from the run's keystroke log as it is saved, and not stored. |
| `clean-40-100` | **Spotless at 40 wpm**. Reach 40 wpm at 100% accuracy in a run of 100 characters or more. | a fair run at 40 wpm or more and 100% accuracy or more, of 100 characters or more | right |
| `clean-60-100` | **Spotless at 60 wpm**. Reach 60 wpm at 100% accuracy in a run of 100 characters or more. | a fair run at 60 wpm or more and 100% accuracy or more, of 100 characters or more | right |
| `clean-80-100` | **Spotless at 80 wpm**. Reach 80 wpm at 100% accuracy in a run of 100 characters or more. | a fair run at 80 wpm or more and 100% accuracy or more, of 100 characters or more | right |
| `clean-100-100` | **Spotless at 100 wpm**. Reach 100 wpm at 100% accuracy in a run of 100 characters or more. | a fair run at 100 wpm or more and 100% accuracy or more, of 100 characters or more | right |
| `clean-120-100` | **Spotless at 120 wpm**. Reach 120 wpm at 100% accuracy in a run of 100 characters or more. | a fair run at 120 wpm or more and 100% accuracy or more, of 100 characters or more | right |
| `clean-90-99` | **99% at 90 wpm**. Reach 90 wpm at 99% accuracy in a run of 100 characters or more. | a fair run at 90 wpm or more and 99% accuracy or more, of 100 characters or more | right |
| `clean-120-99` | **99% at 120 wpm**. Reach 120 wpm at 99% accuracy in a run of 100 characters or more. | a fair run at 120 wpm or more and 99% accuracy or more, of 100 characters or more | right |
| `acc100-runs-10` | **Ten perfect runs**. Finish 10 runs at 100% accuracy. | 10 runs at 100% accuracy | right |
| `acc100-runs-50` | **Fifty perfect runs**. Finish 50 runs at 100% accuracy. | 50 runs at 100% accuracy | right |
| `acc95-row-10` | **Ten steady runs**. Finish 10 runs in a row at 95% accuracy or better. | 10 runs in a row, in the order typed, at 95% accuracy or more | right |
| `acc98-row-10` | **Ten sharp runs**. Finish 10 runs in a row at 98% accuracy or better. | 10 runs in a row, in the order typed, at 98% accuracy or more | right |

### Volume

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `sessions-5` | **Getting going**. Complete five runs. | runs in all (lifetime.sessions) 5 or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `sessions-10` | **Ten runs**. Complete ten runs. | runs in all (lifetime.sessions) 10 or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `sessions-25` | **Twenty-five runs**. Complete twenty-five runs. | runs in all (lifetime.sessions) 25 or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `sessions-50` | **Fifty runs**. Complete fifty runs. | runs in all (lifetime.sessions) 50 or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `sessions-100` | **Centurion**. Complete one hundred runs. | runs in all (lifetime.sessions) 100 or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `sessions-200` | **Two hundred**. Complete two hundred runs. | runs in all (lifetime.sessions) 200 or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `sessions-500` | **Dedicated**. Complete five hundred runs. | runs in all (lifetime.sessions) 500 or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `vol-1k` | **1,000 characters typed**. Type 1,000 characters in all. | characters typed in all (lifetime.chars) 1,000 or more | fixed: Kept (the owner's decision 1); its twin is retired. The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `vol-10k` | **10,000 characters typed**. Type 10,000 characters in all. | characters typed in all (lifetime.chars) 10,000 or more | fixed: Kept (the owner's decision 1); its twin is retired. The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `vol-100k` | **100,000 characters typed**. Type 100,000 characters in all. | characters typed in all (lifetime.chars) 100,000 or more | fixed: Kept (the owner's decision 1); its twin is retired. The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `vol-1m` | **A million characters typed**. Type 1,000,000 characters in all. | characters typed in all (lifetime.chars) 1,000,000 or more | fixed: Kept (the owner's decision 1); its twin is retired. The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `sessions-250` | **250 runs**. Complete 250 runs. | runs in all (lifetime.sessions) 250 or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `sessions-1000` | **1,000 runs**. Complete a thousand runs. | runs in all (lifetime.sessions) 1,000 or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `chars-2m` | **Two million characters**. Type 2,000,000 characters. | characters typed in all (lifetime.chars) 2,000,000 or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `chars-5m` | **Five million characters**. Type 5,000,000 characters. | characters typed in all (lifetime.chars) 5,000,000 or more | fixed: Kept (the owner's decision 1); its twin is retired. The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `chars-10m` | **Ten million characters**. Type 10,000,000 characters. | characters typed in all (lifetime.chars) 10,000,000 or more | fixed: Kept (the owner's decision 1); its twin is retired. The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `five-million-chars` | **Five million**. Type five million characters lifetime. (retired) | characters typed in all (lifetime.chars) 5,000,000 or more | retired: It read lifetime.totalChars, which no profile has, so it could never be earned. It reads the characters typed in all, as Five million characters does. Retired (the owner's decision 1): the same condition as Five million characters (`chars-5m`), which is kept. Whoever earned it keeps it. The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `ten-million-chars` | **Ten million**. Type ten million characters lifetime. (retired) | characters typed in all (lifetime.chars) 10,000,000 or more | retired: The same: lifetime.totalChars, never present. Now the characters typed in all. Retired (the owner's decision 1): the same condition as Ten million characters (`chars-10m`), which is kept. Whoever earned it keeps it. The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `hours-10` | **Ten hours typed**. Spend ten hours actively typing. | time typed in all (lifetime.totalMs) 600 minutes or more | fixed: Kept (the owner's decision 1); its twin is retired. The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `hours-50` | **Fifty hours typed**. Spend fifty hours actively typing. | time typed in all (lifetime.totalMs) 3000 minutes or more | fixed: Kept (the owner's decision 1); its twin is retired. The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `hours-100` | **Hundred hours**. A hundred hours of focused typing. (retired) | time typed in all (lifetime.totalMs) 6000 minutes or more | retired: Retired (the owner's decision 1): the same condition as One hundred hours (`time-100h`), which is kept. Whoever earned it keeps it. The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `sessions-2000` | **2,000 runs**. Complete 2,000 runs. | runs in all (lifetime.sessions) 2,000 or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `sessions-5000` | **5,000 runs**. Complete 5,000 runs. | runs in all (lifetime.sessions) 5,000 or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `sessions-10000` | **10,000 runs**. Complete 10,000 runs. | runs in all (lifetime.sessions) 10,000 or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `chars-25m` | **Twenty-five million characters**. Type 25,000,000 characters. | characters typed in all (lifetime.chars) 25,000,000 or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `chars-50m` | **Fifty million characters**. Type 50,000,000 characters. | characters typed in all (lifetime.chars) 50,000,000 or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |

### Time invested

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `time-30min` | **Half hour**. Type for 30 minutes total. | time typed in all (lifetime.totalMs) 30 minutes or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `time-2h` | **Two hours in**. Type for 2 hours total. | time typed in all (lifetime.totalMs) 120 minutes or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `time-10h` | **Ten hours**. Type for 10 hours total. (retired) | time typed in all (lifetime.totalMs) 600 minutes or more | retired: Retired (the owner's decision 1): the same condition as Ten hours typed (`hours-10`), which is kept. Whoever earned it keeps it. The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `time-50h` | **Fifty hours**. Type for 50 hours total. Real practice. (retired) | time typed in all (lifetime.totalMs) 3000 minutes or more | retired: Retired (the owner's decision 1): the same condition as Fifty hours typed (`hours-50`), which is kept. Whoever earned it keeps it. The owner's decision 2: the lifetime totals it reads leave a flagged run out. |

### Levels

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `level-3` | **Level 3**. Reach level 3 on any keyboard layout: an effective speed of 10 wpm or more. | highest level reached on any track (skill.peak) 3 or more; level 3 is 10 wpm (engine/skill.js) | right |
| `level-5` | **Level 5**. Reach level 5 on any keyboard layout: an effective speed of 20 wpm or more. | highest level reached on any track (skill.peak) 5 or more; level 5 is 20 wpm (engine/skill.js) | right |
| `level-9` | **Level 9**. Reach level 9 on any keyboard layout: an effective speed of 40 wpm or more. | highest level reached on any track (skill.peak) 9 or more; level 9 is 40 wpm (engine/skill.js) | right |
| `level-13` | **Level 13**. Reach level 13 on any keyboard layout: an effective speed of 60 wpm or more. | highest level reached on any track (skill.peak) 13 or more; level 13 is 60 wpm (engine/skill.js) | right |
| `level-17` | **Level 17**. Reach level 17 on any keyboard layout: an effective speed of 80 wpm or more. | highest level reached on any track (skill.peak) 17 or more; level 17 is 80 wpm (engine/skill.js) | right |
| `level-21` | **Level 21**. Reach level 21 on any keyboard layout: an effective speed of 100 wpm or more. | highest level reached on any track (skill.peak) 21 or more; level 21 is 100 wpm (engine/skill.js) | right |
| `level-25` | **Level 25**. Reach level 25 on any keyboard layout: an effective speed of 120 wpm or more. | highest level reached on any track (skill.peak) 25 or more; level 25 is 120 wpm (engine/skill.js) | right |
| `level-31` | **Level 31**. Reach level 31 on any keyboard layout: an effective speed of 150 wpm or more. | highest level reached on any track (skill.peak) 31 or more; level 31 is 150 wpm (engine/skill.js) | right |
| `level-7` | **Level 7**. Reach level 7 on any keyboard layout: an effective speed of 30 wpm or more. | highest level reached on any track (skill.peak) 7 or more; level 7 is 30 wpm (engine/skill.js) | right |
| `level-11` | **Level 11**. Reach level 11 on any keyboard layout: an effective speed of 50 wpm or more. | highest level reached on any track (skill.peak) 11 or more; level 11 is 50 wpm (engine/skill.js) | right |
| `level-15` | **Level 15**. Reach level 15 on any keyboard layout: an effective speed of 70 wpm or more. | highest level reached on any track (skill.peak) 15 or more; level 15 is 70 wpm (engine/skill.js) | right |
| `level-19` | **Level 19**. Reach level 19 on any keyboard layout: an effective speed of 90 wpm or more. | highest level reached on any track (skill.peak) 19 or more; level 19 is 90 wpm (engine/skill.js) | right |
| `level-23` | **Level 23**. Reach level 23 on any keyboard layout: an effective speed of 110 wpm or more. | highest level reached on any track (skill.peak) 23 or more; level 23 is 110 wpm (engine/skill.js) | right |
| `level-27` | **Level 27**. Reach level 27 on any keyboard layout: an effective speed of 130 wpm or more. | highest level reached on any track (skill.peak) 27 or more; level 27 is 130 wpm (engine/skill.js) | right |
| `level-35` | **Level 35**. Reach level 35 on any keyboard layout: an effective speed of 170 wpm or more. | highest level reached on any track (skill.peak) 35 or more; level 35 is 170 wpm (engine/skill.js) | right |

### Streaks

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `streak-2` | **Day two**. Practice on two consecutive days. | the longest run of consecutive days with runs 2 or more | right |
| `streak-3` | **Three-day streak**. Practice on three consecutive days. | the longest run of consecutive days with runs 3 or more | right |
| `streak-7` | **One-week streak**. Practice on seven consecutive days. | the longest run of consecutive days with runs 7 or more | right |
| `streak-14` | **Two-week streak**. Practice on fourteen consecutive days. | the longest run of consecutive days with runs 14 or more | right |
| `streak-30` | **Month streak**. Thirty consecutive days. The keyboard is part of you now. | the longest run of consecutive days with runs 30 or more | right |
| `streak-60` | **Two-month streak**. Sixty consecutive days. | the longest run of consecutive days with runs 60 or more | right |
| `streak-100` | **Hundred-day streak**. One hundred consecutive days. | the longest run of consecutive days with runs 100 or more | right |
| `streak-365` | **Year of practice**. Maintain a 365-day streak. | the longest run of consecutive days with runs 365 or more | right |
| `streak-180` | **Half year**. 180-day streak. | the longest run of consecutive days with runs 180 or more | right |
| `streak-5` | **Five-day streak**. Practice on five consecutive days. | the longest run of consecutive days with runs 5 or more | right |
| `streak-10` | **Ten-day streak**. Practice on ten consecutive days. | the longest run of consecutive days with runs 10 or more | right |
| `streak-21` | **Three-week streak**. Practice on 21 consecutive days. | the longest run of consecutive days with runs 21 or more | right |
| `streak-45` | **Forty-five-day streak**. Practice on 45 consecutive days. | the longest run of consecutive days with runs 45 or more | right |
| `streak-90` | **Ninety-day streak**. Practice on 90 consecutive days. | the longest run of consecutive days with runs 90 or more | right |
| `streak-250` | **250-day streak**. Practice on 250 consecutive days. | the longest run of consecutive days with runs 250 or more | right |
| `streak-500` | **500-day streak**. Practice on 500 consecutive days. | the longest run of consecutive days with runs 500 or more | right |

### Lessons

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `lesson-first` | **First lesson**. Clear lesson 1. | lesson 1 has a best (passed) | right |
| `lesson-stage-1` | **Home row complete**. Clear all home-row lessons (1 to 7). | lessons 1 to 7 all have a best | right |
| `lesson-half` | **Halfway through**. Clear 12 lessons. | numbered lessons with a best 12 or more | right |
| `lesson-graduate` | **Lesson graduate**. Clear a lesson of the final stage. | a lesson of the course's last stage has a best | fixed: It read lessons 20 to 24, the last stage of the course when it had 24 lessons; they are stage 12 now. It reads the course's last stage (lessons 491 to 500). |
| `lesson-all` | **Curriculum complete**. Clear 80 lessons. | numbered lessons with a best 80 or more | right |
| `lesson-3-passed` | **Three down**. Pass 3 lessons. | numbered lessons passed (a best, or a passed lesson result) 3 or more | fixed: It counted a text of your own pinned as a lesson, and only the lesson results kept. It counts the numbered lessons passed, from their bests and the results. |
| `lesson-10-passed` | **Ten down**. Pass 10 lessons. | numbered lessons passed (a best, or a passed lesson result) 10 or more | fixed: As Three down. |
| `lesson-25-passed` | **Quarter way**. Pass 25 lessons. | numbered lessons passed (a best, or a passed lesson result) 25 or more | fixed: As Three down. |
| `lesson-50-passed` | **Halfway there**. Pass 50 lessons. (retired) | numbered lessons passed (a best, or a passed lesson result) 50 or more | retired: As Three down. Retired (the owner's decision 1): the same condition as First fifty (`lesson-50`), which is kept. Whoever earned it keeps it. |
| `lesson-foundation` | **Foundation cleared**. Clear lessons 1 to 9: the home row, then the top and bottom rows. | lessons 1 to 9 all have a best | fixed: The sentence called lessons 1 to 9 the home row; 8 and 9 are the top and bottom rows. The sentence says so. |
| `lesson-50` | **First fifty**. Clear 50 lessons. | numbered lessons with a best 50 or more | fixed: Kept (the owner's decision 1); its twin is retired. |
| `lesson-100` | **First hundred**. Clear 100 lessons. | numbered lessons with a best 100 or more | right |
| `lesson-250` | **Half the lessons**. Clear 250 lessons. | numbered lessons with a best 250 or more | right |
| `lesson-500` | **Curriculum master**. Clear all 500 lessons. | numbered lessons with a best 500 or more (all of them) | right |
| `lesson-wpm-40` | **A lesson at 40 wpm**. Clear a lesson at 40 wpm or faster. | the best of a numbered lesson at 40 wpm or more | right |
| `lesson-wpm-60` | **A lesson at 60 wpm**. Clear a lesson at 60 wpm or faster. | the best of a numbered lesson at 60 wpm or more | right |
| `lesson-wpm-80` | **A lesson at 80 wpm**. Clear a lesson at 80 wpm or faster. | the best of a numbered lesson at 80 wpm or more | right |

### Modes

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `polyglot` | **Polyglot**. Practice in three or more languages. | runs from the word lists of 3 languages or more (the two letters a list's id begins with) | fixed: It counted word lists, so English 1k and English 5k were two languages. It counts languages, the two letters a list's id begins with. |
| `five-modes` | **Mode explorer**. Use five different modes. (retired) | runs of 5 different modes or more | retired: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. Retired (the owner's decision 1): the same condition as Five modes (`modes-5`), which is kept. Whoever earned it keeps it. |
| `code-mode-50` | **Code monkey**. Hit 50 wpm on a code list. | a fair run on a code list at 50 wpm or more | fixed: There is no code mode now, and it matched any list with "code" in its id. It reads a code list ("code-js"); the sentence says so. |
| `code-mode-80` | **Code maestro**. Hit 80 wpm on a code list. | a fair run on a code list at 80 wpm or more | fixed: As Code monkey. |
| `numbers-master` | **Numbers master**. Hit 50 wpm on the Numbers word list. | a fair run on the Numbers list at 50 wpm or more | fixed: There is no numbers gauntlet now, and it matched any list whose id held "numbers". It reads the Numbers word list; the sentence says so. |
| `punctuation-master` | **Punctuation master**. Hit 60 wpm on the Punctuation word list. | a fair run on the Punctuation list at 60 wpm or more | fixed: As Numbers master, for the Punctuation word list. |
| `zen-1k` | **Zen mile**. Type 1,000 characters in a single Zen run. | a Zen run of 1,000 characters or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |

### Challenges

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `challenge-first` | **Challenge victor**. Beat any challenge's goal. | different challenges cleared (challengeBests) 1 or more | right |
| `challenge-five` | **Five challenges down**. Beat five different challenges. | different challenges cleared (challengeBests) 5 or more | right |
| `challenge-all` | **Challenge sweep**. Beat 25 different challenges. | different challenges cleared (challengeBests) 25 or more | right |
| `challenge-100` | **A hundred goals**. Beat 100 different challenges. | different challenges cleared (challengeBests) 100 or more | right |
| `challenge-250` | **Goal keeper**. Beat 250 different challenges. | different challenges cleared (challengeBests) 250 or more | right |
| `challenge-family-speed` | **Speed: a first tier**. Clear any tier of a speed challenge. | a challenge of the speed family cleared | right |
| `challenge-family-distance` | **Distance: a first tier**. Clear any tier of a distance challenge. | a challenge of the distance family cleared | right |
| `challenge-family-accuracy` | **Accuracy: a first tier**. Clear any tier of a accuracy challenge. | a challenge of the accuracy family cleared | right |
| `challenge-family-endurance` | **Endurance: a first tier**. Clear any tier of a endurance challenge. | a challenge of the endurance family cleared | right |
| `challenge-family-consistency` | **Consistency: a first tier**. Clear any tier of a consistency challenge. | a challenge of the consistency family cleared | right |
| `challenge-family-nofix` | **No fixing: a first tier**. Clear any tier of a no-fixing challenge. | a challenge of the nofix family cleared | right |
| `challenge-family-stop` | **Stop on error: a first tier**. Clear any tier of a stop-on-error challenge. | a challenge of the stop family cleared | right |
| `challenge-family-second` | **Second wind: a first tier**. Clear any tier of a second-wind challenge. | a challenge of the second family cleared | right |
| `challenge-family-language` | **Languages: a first tier**. Clear any tier of a language challenge. | a challenge of the language family cleared | right |
| `challenge-family-code` | **Code: a first tier**. Clear any tier of a code challenge. | a challenge of the code family cleared | right |
| `challenge-family-marks` | **Numbers, symbols and capitals: a first tier**. Clear any tier of a numbers, symbols or capitals challenge. | a challenge of the marks family cleared | right |
| `challenge-family-texts` | **Real texts: a first tier**. Clear any tier of a real-text challenge. | a challenge of the texts family cleared | right |
| `challenge-family-yours` | **Your keys: a first tier**. Clear any tier of a your-keys challenge. | a challenge of the yours family cleared | right |
| `daily-3` | **Three days running**. Clear the daily challenge three days in a row. | the daily challenge cleared 3 days in a row | right |
| `daily-7` | **A week of dailies**. Clear the daily challenge seven days in a row. | the daily challenge cleared 7 days in a row | right |
| `daily-30` | **A month of dailies**. Clear the daily challenge 30 days in a row. | the daily challenge cleared 30 days in a row | right |
| `monthly-1` | **A month's goal**. Meet the month's goal on the challenges page. | the month's goal met in 1 different months (game rounds count, engine/periodic.js) | fixed: The owner's decision 3: game rounds still count, and the sentence says "type or play" (or "in runs or games"). |
| `monthly-6` | **Six months' goals**. Meet the month's goal in six different months. | the month's goal met in 6 different months (game rounds count, engine/periodic.js) | fixed: The owner's decision 3: game rounds still count, and the sentence says "type or play" (or "in runs or games"). |
| `monthly-12` | **Twelve months' goals**. Meet the month's goal in twelve different months. | the month's goal met in 12 different months (game rounds count, engine/periodic.js) | fixed: The owner's decision 3: game rounds still count, and the sentence says "type or play" (or "in runs or games"). |
| `year-words-100k` | **A hundred thousand words**. Type 100,000 words in runs or games in one calendar year. | 100,000 words (characters / 5, game rounds included) in one calendar year | fixed: The owner's decision 3: game rounds still count, and the sentence says "type or play" (or "in runs or games"). |
| `year-words-500k` | **Half a million words**. Type 500,000 words in runs or games in one calendar year. | 500,000 words (characters / 5, game rounds included) in one calendar year | fixed: The owner's decision 3: game rounds still count, and the sentence says "type or play" (or "in runs or games"). |
| `year-words-1m` | **A million words**. Type 1,000,000 words in runs or games in one calendar year. | 1,000,000 words (characters / 5, game rounds included) in one calendar year | fixed: The owner's decision 3: game rounds still count, and the sentence says "type or play" (or "in runs or games"). |
| `year-hours-25` | **Twenty-five hours**. Type or play for 25 hours in one calendar year. | 25 hours typed (game rounds included) in one calendar year | fixed: The owner's decision 3: game rounds still count, and the sentence says "type or play" (or "in runs or games"). |
| `year-hours-100` | **A hundred hours**. Type or play for 100 hours in one calendar year. | 100 hours typed (game rounds included) in one calendar year | fixed: The owner's decision 3: game rounds still count, and the sentence says "type or play" (or "in runs or games"). |
| `year-hours-250` | **Two hundred fifty hours**. Type or play for 250 hours in one calendar year. | 250 hours typed (game rounds included) in one calendar year | fixed: The owner's decision 3: game rounds still count, and the sentence says "type or play" (or "in runs or games"). |
| `year-days-100` | **A hundred days**. Type or play on 100 days in one calendar year. | 100 days with a run or a game round in one calendar year | fixed: The owner's decision 3: game rounds still count, and the sentence says "type or play" (or "in runs or games"). |
| `year-days-200` | **Two hundred days**. Type or play on 200 days in one calendar year. | 200 days with a run or a game round in one calendar year | fixed: The owner's decision 3: game rounds still count, and the sentence says "type or play" (or "in runs or games"). |
| `year-days-300` | **Three hundred days**. Type or play on 300 days in one calendar year. | 300 days with a run or a game round in one calendar year | fixed: The owner's decision 3: game rounds still count, and the sentence says "type or play" (or "in runs or games"). |
| `weekly-4` | **Four weeklies**. Clear the weekly challenge in four different weeks. | the weekly challenge cleared in 4 different weeks | right |
| `tier-bronze` | **Bronze tier**. Clear the Bronze speed challenge. | the challenge speed-tier-bronze (now sp-60-40) cleared, under either id | right |
| `tier-silver` | **Silver tier**. Clear the Silver speed challenge. | the challenge speed-tier-silver (now sp-60-70) cleared, under either id | right |
| `tier-gold` | **Gold tier**. Clear the Gold speed challenge. | the challenge speed-tier-gold (now sp-60-90) cleared, under either id | right |
| `tier-platinum` | **Platinum tier**. Clear the Platinum speed challenge. | the challenge speed-tier-platinum (now sp-60-110) cleared, under either id | right |
| `tier-diamond` | **Diamond tier**. Clear the Diamond speed challenge. | the challenge speed-tier-diamond (now sp-60-130) cleared, under either id | right |
| `challenge-perfect-100` | **Perfect hundred**. Clear Perfect 100 (100 words at 100%). | the challenge perfect-100 (now ac-100-100-40) cleared, under either id | right |
| `challenge-precision-50` | **Precision keeper**. Clear the Precision run. | the challenge precision-50 (now ac-50-99-40) cleared, under either id | right |
| `challenge-stop-error` | **No mistakes**. Clear the Stop on error challenge. | the challenge stop-on-error (now so-50-45) cleared, under either id | right |
| `challenge-no-backspace` | **Forward only**. Clear the No backspace challenge. | the challenge no-backspace (now nf-100-95-50) cleared, under either id | right |
| `challenge-hour` | **An hour straight**. Clear the Hour of power challenge. | the challenge hour-of-power (now nd-60-40) cleared, under either id | right |
| `challenge-1000-words` | **Word marathon**. Clear the 1,000 words challenge. | the challenge word-1000 (now ds-1000-50) cleared, under either id | right |
| `challenge-lightning` | **Faster than thought**. Clear the Lightning 15s challenge. | the challenge lightning-15 (now sp-15-80) cleared, under either id | right |
| `challenge-alphabet` | **Alphabet master**. Clear the Alphabet sprint. | the challenge alphabet-sprint cleared, under either id | right |
| `challenge-poetry` | **Poet typist**. Clear the Poetry run. | the challenge poetry-run (now tx-poem-45) cleared, under either id | right |
| `challenge-speech` | **Orator**. Clear the Famous speech challenge. | the challenge speech-run (now tx-speech-50) cleared, under either id | right |
| `challenges-all-classic` | **Classic complete**. Clear all 10 original challenges. | the ten first challenges all cleared, under either id | right |
| `challenges-all-tiers` | **Tier ladder**. Clear every speed tier (Bronze through Diamond). | the five speed tiers all cleared | right |
| `challenge-10` | **Ten challenges down**. Beat 10 different challenges. | different challenges cleared (challengeBests) 10 or more | right |
| `challenge-50` | **Fifty challenges down**. Beat 50 different challenges. | different challenges cleared (challengeBests) 50 or more | right |
| `challenge-500` | **Five hundred goals**. Beat 500 different challenges. | different challenges cleared (challengeBests) 500 or more | right |
| `daily-14` | **Two weeks of dailies**. Clear the daily challenge 14 days in a row. | the daily challenge cleared 14 days in a row | right |
| `daily-100` | **A hundred dailies in a row**. Clear the daily challenge 100 days in a row. | the daily challenge cleared 100 days in a row | right |
| `dailies-50` | **Fifty dailies**. Clear the daily challenge on 50 different days. | the daily challenge cleared on 50 different days | right |
| `weekly-12` | **Twelve weeklies**. Clear the weekly challenge in 12 different weeks. | the weekly challenge cleared in 12 different weeks | right |
| `weekly-52` | **A year of weeklies**. Clear the weekly challenge in 52 different weeks. | the weekly challenge cleared in 52 different weeks | right |

### Drills

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `drills-10` | **Ten drills done**. Finish 10 different drills at 95% accuracy or better. | different drills done (drillBests, kept at 95% over 20 keys) 10 or more | right |
| `drills-50` | **Fifty drills done**. Finish 50 different drills at 95% accuracy or better. | different drills done (drillBests, kept at 95% over 20 keys) 50 or more | right |
| `drills-100` | **A hundred drills done**. Finish 100 different drills at 95% accuracy or better. | different drills done (drillBests, kept at 95% over 20 keys) 100 or more | right |
| `drills-250` | **Drill hall**. Finish 250 different drills at 95% accuracy or better. | different drills done (drillBests, kept at 95% over 20 keys) 250 or more | right |
| `drill-places` | **Under the fingers**. Finish a drill of a key, a row or a finger, on your own layout. | a drill of its family done (home-row) | right |
| `drill-pairs` | **Pairs and groups**. Finish a drill of a letter pair or group. | a drill of its family done (bigram-th) | right |
| `drill-yours` | **Your own keys**. Finish a drill made from your own weakest keys, pairs or missed words. | a drill of its family done (you-keys) | right |
| `drills-25` | **Twenty-five drills done**. Finish 25 different drills at 95% accuracy or better. | different drills done (drillBests, kept at 95% over 20 keys) 25 or more | right |
| `drill-bands` | **Word bands**. Finish a drill of a band of a word list, such as its words 100 to 200. | a drill of its family done (fq-en-100-200) | right |
| `drill-numbers` | **Number drill**. Finish a drill of numbers. | a drill of its family done (num-pairs) | right |
| `drill-symbols` | **Symbol drill**. Finish a drill of a symbol. | a drill of its family done (sym-excl) | right |
| `drill-code` | **Code drill**. Finish a drill of a code list's keywords, symbols, or brackets. | a drill of its family done (cx-code-js-keywords) | right |
| `drill-everyone` | **Everyone's missed words**. Finish the drill of the words everyone misses this week. (with accounts) | a drill of its family done (everyone-missed) | right |

### Bests

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `pr-time-30` | **30-second best**. Set a personal best at the 30-second test. | a personal best for a 30-second test, of any list or rules | right |
| `pr-time-60` | **Minute best**. Set a personal best at the 60-second test. | a personal best for a 60-second test, of any list or rules | right |
| `pr-time-300` | **Five-minute best**. Set a personal best at the 5-minute test. | a personal best for a 300-second test, of any list or rules | right |
| `pr-words-25` | **25-word best**. Set a personal best at 25 words. | a personal best for a 25-word test | right |
| `pr-words-100` | **100-word best**. Set a personal best at 100 words. | a personal best for a 100-word test | right |
| `all-time-prs` | **Time-mode collector**. Set a personal best at every time duration. | personal bests at 15, 30, 60, 120 and 300 seconds | right |
| `pr-time-15` | **15-second best**. Set a personal best at the 15-second test. | a personal best for a 15-second test, of any list or rules | right |
| `pr-time-120` | **Two-minute best**. Set a personal best at the 2-minute test. | a personal best for a 120-second test, of any list or rules | right |
| `pr-words-10` | **10-word best**. Set a personal best at 10 words. | a personal best for a 10-word test | right |
| `pr-words-50` | **50-word best**. Set a personal best at 50 words. | a personal best for a 50-word test | right |
| `all-word-prs` | **Word-count collector**. Set a personal best at 10, 25, 50, and 100 words. | personal bests at 10, 25, 50 and 100 words | right |
| `pr-quote` | **Quote best**. Set a personal best at a quote test. | a personal best for a quote test | right |
| `pr-dialogue` | **Dialogue best**. Set a personal best at a dialogue test. | a personal best for a dialogue test | right |
| `bests-10` | **Ten setups**. Hold personal bests on 10 different setups of timed and word tests. | personal bests on 10 setups of timed and word tests | right |
| `quote-bests-10` | **Ten quotes of your own**. Hold your own best on 10 different quotes. | your own best on 10 different quotes (qid) | right |

### Special

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `comeback` | **Comeback**. Practice again after 7 days or more away. | 7 days or more with no run, between two days with runs | fixed: It compared the times of the runs kept (the last 1,000), more than seven times 24 hours apart. It counts days with no run between two days with runs, from the days kept whole, as Back after a month does. |
| `custom-text` | **Bring your own**. Type one of your texts. | a run of your texts (mode custom) | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `library-reader` | **Library reader**. Type a passage from the public-domain library. | a paragraph of the library typed (not a text of your own) | fixed: It read this browser's own texts for a title containing "passage": a text of your own could earn it, the library could not, and another browser said otherwise. It asks for a paragraph of the library typed. |
| `speed-and-acc` | **Speed and grace**. Hit 80 wpm at 98% accuracy in the same run. | a fair run at 80 wpm or more and 98% accuracy or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `epic-quote` | **Epic-quote tamer**. Type a quote of 500 characters or more. | a quote run of 500 characters or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `fox-pangram` | **Quick brown fox**. Type a pangram from the site's list, such as "the quick brown fox jumps over the lazy dog", with no errors. | the run being saved: a pangram of the site's list (src/data/pangrams.json) typed whole, and no error in the run | fixed: It read the run's text (`target`), which a saved run never keeps, so it could never be earned. It is judged on the run being saved, from the text typed to where the cursor stopped; nothing more is stored. The owner's decision 4: it asks for a pangram of the site's list (src/data/pangrams.json), typed whole, with no error in the run. Kept (the owner's decision 1); its twin is retired. |
| `no-mistakes` | **Untouchable**. Finish a 100+ char run with zero errors. | a run of 100 characters or more with no errors | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `alphabet-word` | **Whole alphabet**. Type the alphabet from a to z, in order, in one run. | the run being saved: the text typed holds the letters a to z in a row, spaces allowed | fixed: As Quick brown fox: never earnable, now judged on the run being saved. The owner's decision 4: kept, and made distinct by a clear rule: the alphabet itself, a to z in a row (spaces allowed), as the Alphabet sprint has it, not the 26 letters in order anywhere with any letters between. |
| `easter-fox` | **The lazy dog**. Type the classic pangram in one run. | the run being saved: the text typed holds "quick brown fox jumps over the lazy dog" | fixed: As Quick brown fox. |
| `easter-pangram-2` | **Sphinx of quartz**. Type the 'Sphinx of black quartz' pangram. | the run being saved: the text typed holds "sphinx of black quartz" | fixed: As Quick brown fox. |
| `easter-100-on-fox` | **Fox runner**. Hit 100 wpm on a pangram run. | the run being saved: a fair run at 100 wpm or more whose text typed holds the classic pangram | fixed: As Quick brown fox. |
| `easter-leetspeak` | **Pi mind**. Type a run whose target contains the first 50 digits of pi. | the run being saved: the text typed holds the first 50 digits of pi | fixed: As Quick brown fox. |
| `easter-call-me-ishmael` | **Call me Ishmael**. Type the opening of Moby-Dick. | the run being saved: the text typed begins "Call me Ishmael" | fixed: As Quick brown fox. |
| `easter-zen-master` | **Zen master**. Complete a 30+ minute Zen run. | a Zen run that lasted 30 minutes or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `easter-no-mistakes-1k` | **Untouchable thousand**. 1,000 or more characters at 100% accuracy with no backspace. | the run being saved: 100% accuracy, 1,000 characters or more, and no Backspace | fixed: As First take: any run of 1,000 characters at 100% earned it, Backspace or not. Now judged on the run being saved. |
| `easter-three-in-row` | **Hat trick**. Finish three runs in a row at 90 wpm or faster and 95% accuracy or better. | three fair runs in a row at 90 wpm or more and 95% accuracy or more | fixed: It read only the newest three runs, so three in a row earlier in the history were missed, and the sentence said "90+ wpm and 95+ accuracy". It reads any three in a row, in the order typed; the sentence is in the site's words. |
| `easter-alphabet` | **Full alphabet**. Type a run containing every letter of the alphabet. (retired) | the run being saved: the text typed holds all 26 letters (retired: the same as Quick brown fox until November 22, 2026) | retired: As Quick brown fox; its condition was Quick brown fox's, every letter anywhere in the text typed. Retired (the owner's decision 1): the same condition as Quick brown fox (`fox-pangram`), which is kept. Whoever earned it keeps it. |
| `easter-leap` | **Leap day**. Practice on February 29. | a run on February 29, local time | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `easter-pi` | **Pi day**. Practice on March 14. | a run on March 14, local time | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `easter-newyear` | **Resolution kept**. Practice on January 1. | a run on January 1, local time | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `easter-friday-13` | **Unlucky day**. Practice on Friday the 13th. | a run on a Friday the 13th, local time | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |

### Consistency

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `consistency-90` | **Metronome**. Hit 90% consistency in any run. | a run at 90% consistency or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `consistency-95` | **Tempo lord**. Hit 95% consistency in any run. | a run at 95% consistency or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `cons-80-500` | **Even pace**. Reach 80% consistency in a run of 500 characters or more. | a run at 80% consistency or more of 500 characters or more | right |
| `cons-85-60` | **Steady at 60 wpm**. Reach 85% consistency at 60 wpm or faster in one run. | a fair run at 85% consistency or more and 60 wpm or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `cons-90-80` | **Steady at 80 wpm**. Reach 90% consistency at 80 wpm or faster in one run. | a fair run at 90% consistency or more and 80 wpm or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `cons-85-runs-10` | **Ten even runs**. Finish 10 runs at 85% consistency or better. | 10 runs at 85% consistency or more | right |

### Collections and pins

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `quote-collector` | **Quote collector**. Build a collection with at least 5 quotes. | a collection holding 5 quotes or more | right |
| `collection-first` | **A first collection**. Make a collection. | a collection kept (not deleted) | right |
| `collections-5` | **Five collections**. Keep five collections. | 5 collections kept | right |
| `collection-25` | **A full collection**. Put 25 texts in one collection. | a collection holding 25 texts | right |
| `collection-kinds` | **Every kind of text**. Put a quote, a poem, an idiom, and a parable in one collection. | a collection holding a quote, a poem, an idiom and a parable | right |
| `pin-first` | **A first pin**. Pin something you can start, such as a test, a game, or a book. | a pin kept (not deleted) | right |
| `pins-5` | **Five pins**. Keep five pins at once. | 5 pins kept at once | right |

### Recovery

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `recover-bad-session` | **Back on track**. After a run at 60% accuracy or less, reach 95% within 3 runs. | after a run at 60% accuracy or less, one at 95% or more within the next three, in the order typed | fixed: The runs are kept newest first, and it looked at the three runs before the bad one, not after it. It reads them in the order typed. |
| `from-the-pit` | **From the pit**. After a run under 60% accuracy, reach 90% within three runs. | after a run under 60% accuracy, one at 90% or more within the next three, in the order typed | fixed: An accuracy of 0 read as 100, so the worst run could not start it. Fixed with the order shared with Back on track. |
| `return-30` | **Back after a month**. Practice again after 30 days or more without a run. | 30 days or more with no run, between two days with runs | right |
| `return-90` | **Back after a season**. Practice again after 90 days or more without a run. | 90 days or more with no run, between two days with runs | right |
| `streak-rebuilt` | **Streak rebuilt**. Reach a seven-day streak a second time, after the first one ended. | two separate streaks of 7 days | right |

### Time of day

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `early-bird` | **Early bird**. Finish a run before 7 AM local time. | a run before 7 AM, local time | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `night-owl` | **Night owl**. Finish a run after midnight (between 12 AM and 4 AM). | a run from midnight to before 4 AM, local time | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `lunch-break` | **Lunch break**. Finish a run between noon and 1 PM. | a run from noon to before 1 PM, local time | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `weekend-warrior` | **Weekend warrior**. Type at least one run on a Saturday and one on a Sunday. | a run on a Saturday and a run on a Sunday, local time | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `time-day-weekend` | **Weekend typist**. Complete a run on a Saturday or Sunday. | a run on a Saturday or a Sunday, local time | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `hours-12-of-day` | **Day and night**. Practice in 12 different hours of the day. | runs in 12 different local hours of the day | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `hours-24-of-day` | **Around the clock**. Practice in every one of the 24 hours of the day. | runs in all 24 local hours of the day | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `runs-morning-50` | **Morning habit**. Finish 50 runs between 5 AM and noon. | 50 runs from 5:00 to before 12:00, local time | right |
| `runs-afternoon-50` | **Afternoon habit**. Finish 50 runs between noon and 5 PM. | 50 runs from 12:00 to before 17:00, local time | right |
| `runs-evening-50` | **Evening habit**. Finish 50 runs between 5 PM and 10 PM. | 50 runs from 17:00 to before 22:00, local time | right |
| `runs-night-50` | **Night habit**. Finish 50 runs between 10 PM and 5 AM. | 50 runs from 22:00 to before 5:00, local time | right |

### Endurance

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `endurance-5` | **Five-minute mile**. Complete a single run lasting 5 minutes. | a run that lasted 5 minutes or more (its time, ms) | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. Kept (the owner's decision 1); its twin is retired. |
| `endurance-15` | **Quarter hour**. Complete a single run lasting 15 minutes. | a run that lasted 15 minutes or more (its time, ms) | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. Kept (the owner's decision 1); its twin is retired. |
| `endurance-30` | **Half an hour in one run**. Complete a single run lasting 30 minutes. | a run that lasted 30 minutes or more (its time, ms) | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. Kept (the owner's decision 1); its twin is retired. |
| `endurance-10` | **Ten-minute focus**. Type for 10 minutes in a single run. | a run that lasted 10 minutes or more (its time, ms) | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `endurance-60` | **Hour of typing**. Type for an entire hour in one run. | a run that lasted 60 minutes or more (its time, ms) | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. Kept (the owner's decision 1); its twin is retired. |
| `endurance-5min` | **Five-minute push**. Type for 5 minutes or more in one run. (retired) | a run that lasted 5 minutes or more (its time, ms) | retired: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. Retired (the owner's decision 1): the same condition as Five-minute mile (`endurance-5`), which is kept. Whoever earned it keeps it. |
| `endurance-15min` | **Fifteen-minute push**. Type for 15 minutes or more in one run. (retired) | a run that lasted 15 minutes or more (its time, ms) | retired: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. Retired (the owner's decision 1): the same condition as Quarter hour (`endurance-15`), which is kept. Whoever earned it keeps it. |
| `endurance-30min` | **Half-hour push**. Type for 30 minutes or more in one run. (retired) | a run that lasted 30 minutes or more (its time, ms) | retired: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. Retired (the owner's decision 1): the same condition as Half an hour in one run (`endurance-30`), which is kept. Whoever earned it keeps it. |
| `endurance-60min` | **Hour-long push**. Type for 60 minutes or more in one run. (retired) | a run that lasted 60 minutes or more (its time, ms) | retired: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. Retired (the owner's decision 1): the same condition as Hour of typing (`endurance-60`), which is kept. Whoever earned it keeps it. |
| `endurance-run-30` | **Thirty minutes, start to end**. Finish an endurance run of 30 minutes to its end. | an endurance run of 30 minutes finished to its end (a best kept for it) | right |
| `endurance-run-60` | **One hour, start to end**. Finish an endurance run of one hour to its end. | an endurance run of 60 minutes finished to its end (a best kept for it) | right |
| `endurance-run-120` | **Two hours, start to end**. Finish an endurance run of 2 hours to its end. | an endurance run of 120 minutes finished to its end (a best kept for it) | right |
| `endurance-run-240` | **Four hours, start to end**. Finish an endurance run of 4 hours to its end. | an endurance run of 240 minutes finished to its end (a best kept for it) | right |
| `endurance-run-480` | **Eight hours, start to end**. Finish an endurance run of 8 hours to its end. | an endurance run of 480 minutes finished to its end (a best kept for it) | right |
| `endurance-40-30` | **Forty for half an hour**. Finish a 30-minute endurance run at 40 wpm or faster. | the best of the 30-minute endurance run at 40 wpm or more | right |
| `endurance-80-30` | **Eighty for half an hour**. Finish a 30-minute endurance run at 80 wpm or faster. | the best of the 30-minute endurance run at 80 wpm or more | right |
| `endurance-60-60` | **Sixty for an hour**. Finish a one-hour endurance run at 60 wpm or faster. | the best of the 60-minute endurance run at 60 wpm or more | right |

### Practice

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `missed-curated` | **Self-aware**. Track at least 25 different missed words. | 25 words or more in the missed-words list | right |
| `missed-cleared` | **Cleaning house**. Reduce your missed-words list below 10 after it grew above 25. | the missed-words list under 10 after it held 25 or more (missedWordsPeak) | right |
| `missed-drill-1` | **Your missed words**. Practice your missed words. | a run of your missed words (list "missed") | right |
| `missed-drill-25` | **Twenty-five missed-word runs**. Practice your missed words 25 times. | 25 runs of your missed words | right |

### Library

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `library-first-paragraph` | **First paragraph**. Type your first paragraph from a public-domain book. | a paragraph of a library book typed | right |
| `library-first-chapter` | **Chapter complete**. Type at least 10 paragraphs in a single book. | 10 paragraphs of one library book typed | right |
| `library-bookworm` | **Bookworm**. Have typed paragraphs across 5 different books. | paragraphs typed in 5 library books | right |
| `library-chars-10k` | **First chapter**. Type 10,000 characters from the public-domain library. | 10,000 characters typed in runs of library books (the runs kept) | fixed: It added up `chars` on a book's record, which keeps paragraphs and no characters, so it could never be earned. It adds up the characters of the runs of library books kept. |
| `library-chars-50k` | **Bound volume**. Type 50,000 characters from the library. | 50,000 characters typed in runs of library books (the runs kept) | fixed: As First chapter (library characters). |
| `library-chars-200k` | **Full novel**. Type 200,000 characters from the library. | 200,000 characters typed in runs of library books (the runs kept) | fixed: As First chapter (library characters). |
| `library-books-10` | **Ten authors**. Have typed paragraphs across 10 different books. | paragraphs typed in 10 library books | right |
| `library-paragraphs-100` | **A hundred paragraphs**. Type 100 paragraphs from the public-domain library. | 100 paragraphs of the library typed | right |
| `library-paragraphs-500` | **Five hundred paragraphs**. Type 500 paragraphs from the library. | 500 paragraphs of the library typed | right |
| `library-paragraphs-2000` | **Two thousand paragraphs**. Type 2,000 paragraphs from the library. | 2000 paragraphs of the library typed | right |
| `library-book-100` | **Deep in one book**. Type 100 paragraphs of one book from the library. | 100 paragraphs of one library book typed | right |
| `library-book-500` | **Lost in one book**. Type 500 paragraphs of one book from the library. | 500 paragraphs of one library book typed | right |
| `library-chapters-10` | **Ten chapters**. Type paragraphs in 10 different chapters of the library's books. | paragraphs typed in 10 chapters of library books | right |
| `library-books-25` | **Twenty-five books**. Have typed paragraphs across 25 different books. | paragraphs typed in 25 library books | right |
| `library-books-50` | **Fifty books**. Have typed paragraphs across 50 different books. | paragraphs typed in 50 library books | right |

### Variety

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `variety-modes` | **Sampler**. Try all six modes: time, words, quote, zen, your texts, and adaptive. | runs of time, words, quote, zen, custom and adaptive | fixed: The sentence said "custom"; the site's word is "your texts". |
| `variety-langs` | **Polyglot typist**. Practice from 10 different word lists. | runs from 10 different word lists | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `variety-langs-3` | **Multi-list**. Practice from 3 different word lists. | runs from 3 different word lists | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. Kept (the owner's decision 1); its twin is retired. |
| `variety-langs-5` | **Diverse drills**. Practice from 5 different word lists. | runs from 5 different word lists | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `variety-langs-20` | **Curriculum tourist**. Practice from 20 different word lists. | runs from 20 different word lists | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `variety-drills-half` | **Drill explorer**. Practice with 35 different drills or more. | 35 different drills run (a run's link) or done | fixed: It read `drill` on a run, which no run keeps, so it could never be earned. It reads the drill a run's link names, and the drills done. |
| `variety-fingers` | **Every finger**. Type with all eight fingers and a thumb on the space bar. | samples on the eight fingers and the right thumb (the space bar) in the per-finger map | fixed: It asked for the left thumb, which no key of any of the 70 layouts uses (the space bar is the right thumb's), so it could never be earned. It asks for the eight fingers and the right thumb, renamed Every finger. |
| `modes-5` | **Five modes**. Use five different practice modes. | runs of 5 different modes or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. Kept (the owner's decision 1); its twin is retired. |
| `modes-all` | **Mode collector**. Use eight modes: time, words, quote, zen, your texts, adaptive, idiom, and poem. | runs of time, words, quote, zen, custom, adaptive, idiom and poem | fixed: The sentence said "every practice mode", untrue once the site had more than these eight. The sentence names them. |
| `langs-3` | **Polyglot starter**. Practice in three different word sources. (retired) | runs from 3 different word lists | retired: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. Retired (the owner's decision 1): the same condition as Multi-list (`variety-langs-3`), which is kept. Whoever earned it keeps it. |
| `authors-5` | **Curator**. Type quotes from five different authors. | quotes typed to the end from 5 authors, by full name (engine/quote-authors.js) | fixed: The owner's decision 5: authors by full name (engine/quote-authors.js, written by scripts/build-quote-authors.mjs from src/data/quotes.json). It went by the word a quote's id begins with, so John Adams, John Quincy Adams and Henry Adams were one author, and William Blake and William Shakespeare were too. |

### Time

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `time-1h` | **One hour**. Spend a total of one hour typing. | time typed in all (lifetime.totalMs) 60 minutes or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `time-5h` | **Five hours**. Spend five hours typing. | time typed in all (lifetime.totalMs) 300 minutes or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `time-25h` | **Twenty-five hours in all**. Type for 25 hours in all. | time typed in all (lifetime.totalMs) 1500 minutes or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `time-100h` | **One hundred hours**. Spend 100 hours typing. | time typed in all (lifetime.totalMs) 6000 minutes or more | fixed: Kept (the owner's decision 1); its twin is retired. The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `time-500h` | **Five hundred hours**. Spend 500 hours typing. Expert territory. | time typed in all (lifetime.totalMs) 30000 minutes or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `time-250h` | **Two hundred fifty hours in all**. Type for 250 hours in all. | time typed in all (lifetime.totalMs) 15000 minutes or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `time-1000h` | **A thousand hours**. Type for 1,000 hours in all. | time typed in all (lifetime.totalMs) 60000 minutes or more | fixed: The owner's decision 2: the lifetime totals it reads leave a flagged run out. |
| `day-hour` | **An hour in a day**. Type for an hour in one day. | an hour of runs in one day | right |
| `day-3h` | **Three hours in a day**. Type for three hours in one day. | three hours of runs in one day | right |
| `day-runs-25` | **Twenty-five runs in a day**. Finish 25 runs in one day. | 25 runs in one day | right |
| `day-runs-100` | **A hundred runs in a day**. Finish 100 runs in one day. | 100 runs in one day | right |
| `day-chars-50k` | **Fifty thousand in a day**. Type 50,000 characters in one day. | 50,000 characters of runs in one day | right |

### Rituals

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `monday-morning` | **Monday momentum**. Practice on a Monday before 9 AM. | a run on a Monday before 9 AM, local time | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `days-10` | **Ten days of practice**. Practice on 10 different days. | 10 different days with runs | right |
| `days-30` | **Thirty days of practice**. Practice on 30 different days. | 30 different days with runs | right |
| `days-100` | **A hundred days of practice**. Practice on 100 different days. | 100 different days with runs | right |
| `days-250` | **250 days of practice**. Practice on 250 different days. | 250 different days with runs | right |
| `days-500` | **500 days of practice**. Practice on 500 different days. | 500 different days with runs | right |
| `days-1000` | **A thousand days of practice**. Practice on 1,000 different days. | 1000 different days with runs | right |
| `weekdays-all` | **Every day of the week**. Practice on each of the seven days of the week, Monday to Sunday. | runs on each of the seven days of the week | right |
| `weeks-10` | **Ten weeks**. Practice in 10 different weeks. | runs in 10 different weeks, Monday to Sunday | right |
| `weeks-52` | **Fifty-two weeks**. Practice in 52 different weeks. | runs in 52 different weeks | right |
| `weekends-10` | **Ten weekends**. Practice on 10 different weekends. | runs on 10 different weekends | right |
| `months-12` | **Twelve months**. Practice in 12 different calendar months. | runs in 12 different calendar months | right |

### Mastery

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `quote-25` | **Twenty-five quotes**. Complete twenty-five different quotes. | 25 different quote pieces typed to the end | right |
| `quote-100` | **Quote scholar**. Complete one hundred different quotes. | 100 different quote pieces typed to the end | right |
| `idiom-25` | **Phrase keeper**. Complete twenty-five different idioms. | 25 different idiom pieces typed to the end | right |
| `poem-10` | **Verse keeper**. Complete ten public-domain poems. | 10 different poem pieces typed to the end | right |
| `poem-25` | **Verse scholar**. Complete twenty-five public-domain poems. | 25 different poem pieces typed to the end | right |
| `books-1` | **A first book**. Start typing a book from the library. | a library book begun (a record in bookProgress) | right |
| `books-5` | **Five-book shelf**. Begin five different books. | 5 library books begun | right |
| `quote-250` | **Quote keeper**. Complete 250 different quotes. | 250 different quote pieces typed to the end | right |
| `quote-500` | **Quote library**. Complete 500 different quotes. | 500 different quote pieces typed to the end | right |
| `idiom-100` | **Phrase scholar**. Complete 100 different idioms. | 100 different idiom pieces typed to the end | right |
| `idiom-250` | **Phrase book**. Complete 250 different idioms. | 250 different idiom pieces typed to the end | right |
| `poem-50` | **Verse book**. Complete 50 public-domain poems. | 50 different poem pieces typed to the end | right |
| `parable-10` | **Parable keeper**. Complete 10 different parables. | 10 different parable pieces typed to the end | right |
| `parable-50` | **Parable scholar**. Complete 50 different parables. | 50 different parable pieces typed to the end | right |
| `dialogue-10` | **Ten conversations**. Complete 10 different dialogue passages. | 10 different dialogue pieces typed to the end | right |
| `dictionary-25` | **Twenty-five entries**. Complete 25 different dictionary entries. | 25 different dictionary pieces typed to the end | right |
| `dictionary-100` | **A hundred entries**. Complete 100 different dictionary entries. | 100 different dictionary pieces typed to the end | right |

### Games

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `game-first-round` | **First round**. Finish a round of any game. | a round of any game | right |
| `games-rounds-10` | **Ten rounds**. Finish 10 rounds of the games. | 10 rounds of the games, in all | right |
| `games-rounds-50` | **Fifty rounds**. Finish 50 rounds of the games. | 50 rounds of the games, in all | right |
| `games-rounds-250` | **Two hundred fifty rounds**. Finish 250 rounds of the games. | 250 rounds of the games, in all | right |
| `games-every-game` | **Every game**. Finish a round of each of the seven games. | a round of each game | right |
| `games-every-mode` | **Every mode of every game**. Finish a round in each of the 20 modes of the games. | a round in each mode of each game | right |
| `games-days-7` | **A week of games**. Play the games on 7 different days. | game rounds on 7 different days | right |
| `games-days-30` | **A month of games**. Play the games on 30 different days. | game rounds on 30 different days | right |
| `games-hour` | **An hour of games**. Type for an hour in all in the games. | 1 hour of typing in the games (gameMs), in all | right |
| `games-10h` | **Ten hours of games**. Type for 10 hours in all in the games. | 10 hours of typing in the games (gameMs), in all | right |

### Catch the Word

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `game-catch-25` | **Steady hands**. Catch 25 words in a row in Catch the Word. | a combo of 25 (bestStreak) in Catch the Word | right |
| `game-catch-50` | **Word catcher**. Catch 50 words in one round of Catch the Word. | 50 words caught in one round of Catch the Word | right |
| `catch-rounds-25` | **Twenty-five catches**. Finish 25 rounds of Catch the Word. | 25 rounds of Catch the Word | right |
| `catch-100` | **A hundred caught**. Catch 100 words in one round of Catch the Word. | 100 words caught in one round of Catch the Word | right |
| `catch-combo-50` | **Fifty in a row**. Catch 50 words in a row in Catch the Word. | a combo of 50 in Catch the Word | right |
| `catch-sprint-40` | **Sprint catcher**. Catch 40 words in one Sprint round of Catch the Word. | 40 in one Sprint round of Catch the Word | right |
| `catch-defuse-30` | **Defuser**. Catch 30 words in one Defuse round of Catch the Word. | 30 in one Defuse round of Catch the Word | right |
| `catch-total-1000` | **A thousand caught**. Catch 1,000 words in all in Catch the Word. | 1,000 words caught in all in Catch the Word | right |
| `catch-all-modes` | **Every way to catch**. Finish a round in each of the three modes of Catch the Word. | a round in each mode of Catch the Word | right |

### Typing Race

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `game-race-60` | **Ghost at 60**. Beat the 60 wpm ghost in Typing Race. | a win against the ghost of race-medium | right |
| `game-race-100` | **Ghost at 100**. Beat the 100 wpm ghost in Typing Race. | a win against the ghost of race-pro | right |
| `race-40` | **Ghost at 40**. Beat the 40 wpm ghost in Typing Race. | a win against the ghost of race-easy | right |
| `race-80` | **Ghost at 80**. Beat the 80 wpm ghost in Typing Race. | a win against the ghost of race-hard | right |
| `race-best` | **Faster than yourself**. Beat the ghost of your fastest win in Typing Race. | a win against the ghost of race-best | right |
| `race-120` | **A win at 120 wpm**. Win a race in Typing Race at 120 wpm or faster. | a win in Typing Race at 120 wpm or more (highScore, kept from wins) | right |
| `race-wins-10` | **Ten wins**. Win 10 races in Typing Race. | 10 wins in Typing Race | right |
| `race-wins-50` | **Fifty wins**. Win 50 races in Typing Race. | 50 wins in Typing Race | right |
| `race-rounds-25` | **Twenty-five races**. Finish 25 races in Typing Race. | 25 races in Typing Race | right |

### Boss Battle

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `game-boss-win` | **Gauntlet**. Defeat all five bosses in Boss Battle. | a round of Boss Battle won (all five bosses) | right |
| `game-boss-hard` | **Hard gauntlet**. Defeat all five bosses in Boss Battle on Hard. | a round of Boss Battle on Hard won | right |
| `boss-first` | **First boss down**. Defeat a boss in Boss Battle. | a boss defeated in Boss Battle | right |
| `boss-three` | **Three bosses down**. Defeat three bosses in one round of Boss Battle. | three bosses defeated in one round of Boss Battle | right |
| `boss-wins-5` | **Five gauntlets**. Defeat all five bosses in five rounds of Boss Battle. | 5 wins in Boss Battle | right |
| `boss-hard-5` | **Five hard gauntlets**. Defeat all five bosses on Hard in five rounds of Boss Battle. | 5 wins in Boss Battle on Hard | right |
| `boss-combo-30` | **Combo of 30**. Reach a combo of 30 in Boss Battle. | a combo of 30 in Boss Battle | right |
| `boss-rounds-25` | **Twenty-five battles**. Finish 25 rounds of Boss Battle. | 25 rounds of Boss Battle | right |

### Punctuation Storm

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `game-storm-30` | **Storm chaser**. Clear 30 fragments in one round of Punctuation Storm. | 30 fragments in one round of Punctuation Storm | right |
| `storm-15` | **First squall**. Clear 15 fragments in one round of Punctuation Storm. | 15 fragments in one round of Punctuation Storm | right |
| `storm-60` | **Storm rider**. Clear 60 fragments in one round of Punctuation Storm. | 60 fragments in one round of Punctuation Storm | right |
| `storm-prose-30` | **Prose storm**. Clear 30 fragments in one Prose round of Punctuation Storm. | 30 fragments in one Prose round | right |
| `storm-code-30` | **Code storm**. Clear 30 fragments in one Code round of Punctuation Storm. | 30 fragments in one Code round | right |
| `storm-combo-25` | **Storm combo**. Reach a combo of 25 in Punctuation Storm. | a combo of 25 in Punctuation Storm | right |
| `storm-total-500` | **Five hundred fragments**. Clear 500 fragments in all in Punctuation Storm. | 500 fragments in all in Punctuation Storm | right |
| `storm-all-modes` | **Every storm**. Finish a round in each of the three modes of Punctuation Storm. | a round in each mode of Punctuation Storm | right |

### Star Shooter

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `game-stars-40` | **Clear skies**. Destroy 40 asteroids in one round of Star Shooter. | 40 asteroids in one round of Star Shooter | right |
| `stars-20` | **First volley**. Destroy 20 asteroids in one round of Star Shooter. | 20 asteroids in one round of Star Shooter | right |
| `stars-80` | **Asteroid field**. Destroy 80 asteroids in one round of Star Shooter. | 80 asteroids in one round of Star Shooter | right |
| `stars-sprint-50` | **Sprint shooter**. Destroy 50 asteroids in one Sprint round of Star Shooter. | 50 asteroids in one Sprint round | right |
| `stars-survival-60` | **Survivor**. Destroy 60 asteroids in one Survival round of Star Shooter. | 60 asteroids in one Survival round | right |
| `stars-combo-30` | **Steady aim**. Reach a combo of 30 in Star Shooter. | a combo of 30 in Star Shooter | right |
| `stars-total-1000` | **A thousand asteroids**. Destroy 1,000 asteroids in all in Star Shooter. | 1,000 asteroids in all in Star Shooter | right |
| `stars-all-modes` | **Every flight**. Finish a round in each of the three modes of Star Shooter. | a round in each mode of Star Shooter | right |

### Word Stack

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `game-stack-10` | **Full rows**. Clear 10 rows in one round of Word Stack. (retired) | 10 rows in one round of Word Stack (retired) | right |
| `stack-rows-3` | **First rows**. Clear three rows in one round of Word Stack. (retired) | 3 rows in one round of Word Stack (retired) | right |
| `stack-rows-25` | **Deep well**. Clear 25 rows in one round of Word Stack. (retired) | 25 rows in one round of Word Stack (retired) | right |
| `stack-total-200` | **Two hundred rows**. Clear 200 rows in all in Word Stack. (retired) | 200 rows in all in Word Stack (retired) | right |
| `stack-all-modes` | **Both wells**. Finish a round in each of the two modes of Word Stack. (retired) | a round in each mode of Word Stack (retired) | right |

### Word Snake

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `game-snake-25` | **Long snake**. Eat 25 words in one round of Word Snake. (retired) | 25 words in one round of Word Snake (retired) | right |
| `snake-words-10` | **Growing**. Eat 10 words in one round of Word Snake. (retired) | 10 words in one round of Word Snake (retired) | right |
| `snake-words-50` | **Very long snake**. Eat 50 words in one round of Word Snake. (retired) | 50 words in one round of Word Snake (retired) | right |
| `snake-total-500` | **Five hundred words**. Eat 500 words in all in Word Snake. (retired) | 500 words in all in Word Snake (retired) | right |
| `snake-all-modes` | **Both gardens**. Finish a round in each of the two modes of Word Snake. (retired) | a round in each mode of Word Snake (retired) | right |

### Typing Golf

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `game-golf-clean` | **Clean card**. Play all nine holes of Typing Golf at par. | all nine holes of a round of Typing Golf at par | right |
| `golf-par-5` | **Five at par**. Play five holes of one round of Typing Golf at par. | five holes of a round of Typing Golf at par | right |
| `golf-total-100` | **A hundred at par**. Play 100 holes at par in all in Typing Golf. | 100 holes at par in all in Typing Golf | right |
| `golf-all-modes` | **Both courses**. Finish a round on each of the two courses of Typing Golf. | a round on each course of Typing Golf | right |

### Course stages

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `course-stage-2` | **Stage 2: Top and bottom rows**. Clear both lessons of stage 2. | every lesson of stage 2 (2) has a best | right |
| `course-stage-3` | **Stage 3: Single-key drills**. Clear all 11 lessons of stage 3. | every lesson of stage 3 (11) has a best | right |
| `course-stage-4` | **Stage 4: Letter introduction A to Z**. Clear all 26 lessons of stage 4. | every lesson of stage 4 (26) has a best | right |
| `course-stage-5` | **Stage 5: Number key intro 0 to 9**. Clear all 10 lessons of stage 5. | every lesson of stage 5 (10) has a best | right |
| `course-stage-6` | **Stage 6: Reach drills**. Clear all 11 lessons of stage 6. | every lesson of stage 6 (11) has a best | right |
| `course-stage-7` | **Stage 7: Confusable letters**. Clear all seven lessons of stage 7. | every lesson of stage 7 (7) has a best | right |
| `course-stage-8` | **Stage 8: Bigrams and trigrams**. Clear all 36 lessons of stage 8. | every lesson of stage 8 (36) has a best | right |
| `course-stage-9` | **Stage 9: Common words**. Clear all five lessons of stage 9. | every lesson of stage 9 (5) has a best | right |
| `course-stage-10` | **Stage 10: Top-1000 word frequency**. Clear all 20 lessons of stage 10. | every lesson of stage 10 (20) has a best | right |
| `course-stage-11` | **Stage 11: Common phrases**. Clear all 20 lessons of stage 11. | every lesson of stage 11 (20) has a best | right |
| `course-stage-12` | **Stage 12: Speed builders**. Clear all 11 lessons of stage 12. | every lesson of stage 12 (11) has a best | right |
| `course-stage-13` | **Stage 13: Capitalization and shift**. Clear all eight lessons of stage 13. | every lesson of stage 13 (8) has a best | right |
| `course-stage-14` | **Stage 14: Punctuation in context**. Clear all 14 lessons of stage 14. | every lesson of stage 14 (14) has a best | right |
| `course-stage-15` | **Stage 15: Punctuation edge cases**. Clear all 14 lessons of stage 15. | every lesson of stage 15 (14) has a best | right |
| `course-stage-16` | **Stage 16: Numbers and symbols**. Clear all 12 lessons of stage 16. | every lesson of stage 16 (12) has a best | right |
| `course-stage-17` | **Stage 17: Number patterns**. Clear all 10 lessons of stage 17. | every lesson of stage 17 (10) has a best | right |
| `course-stage-18` | **Stage 18: Programming**. Clear all 74 lessons of stage 18. | every lesson of stage 18 (74) has a best | right |
| `course-stage-19` | **Stage 19: Long-form prose**. Clear all 63 lessons of stage 19. | every lesson of stage 19 (63) has a best | right |
| `course-stage-20` | **Stage 20: Poetry**. Clear all 20 lessons of stage 20. | every lesson of stage 20 (20) has a best | right |
| `course-stage-21` | **Stage 21: Famous speeches**. Clear all 31 lessons of stage 21. | every lesson of stage 21 (31) has a best | right |
| `course-stage-22` | **Stage 22: Historical documents**. Clear all 15 lessons of stage 22. | every lesson of stage 22 (15) has a best | right |
| `course-stage-23` | **Stage 23: Sentence rhythm**. Clear all five lessons of stage 23. | every lesson of stage 23 (5) has a best | right |
| `course-stage-24` | **Stage 24: Foreign phrases**. Clear all five lessons of stage 24. | every lesson of stage 24 (5) has a best | right |
| `course-stage-25` | **Stage 25: Endurance runs**. Clear all five lessons of stage 25. | every lesson of stage 25 (5) has a best | right |
| `course-stage-26` | **Stage 26: Professional copy**. Clear all five lessons of stage 26. | every lesson of stage 26 (5) has a best | right |
| `course-stage-27` | **Stage 27: Specialized formats**. Clear all 43 lessons of stage 27. | every lesson of stage 27 (43) has a best | right |
| `course-stage-28` | **Stage 28: Final mastery**. Clear all 10 lessons of stage 28. | every lesson of stage 28 (10) has a best | right |

### Kinds of typing

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `kind-poem` | **First poem**. Type a poem. | a run of the mode "poem" | right |
| `kind-idiom` | **First idiom**. Type an idiom. | a run of the mode "idiom" | right |
| `kind-parable` | **First parable**. Type a parable. | a run of the mode "parable" | right |
| `kind-speech` | **First speech**. Type from a speech. | a run of the mode "speech" | right |
| `kind-song` | **First song**. Type from a song. | a run of the mode "song" | right |
| `kind-selftalk` | **First self-talk line**. Type a self-talk line. | a run of the mode "selftalk" | right |
| `kind-fact` | **First fact**. Type a fact. | a run of the mode "fact" | right |
| `kind-rhyme` | **First rhyme**. Type a rhyme. | a run of the mode "rhyme" | right |
| `kind-twister` | **First tongue twister**. Type a tongue twister. | a run of the mode "twister" | right |
| `kind-wikipedia` | **First article**. Type from a Wikipedia article. | a run of the mode "wikipedia" | right |
| `kind-letters` | **First letter practice**. Finish a run of letter practice. | a run of the mode "letters" | right |
| `kind-dialogue` | **First dialogue**. Type a dialogue passage. | a run of the mode "dialogue" | right |
| `kind-dictionary` | **First dictionary entry**. Type a dictionary entry. | a run of the mode "dictionary" | right |
| `kind-adaptive` | **First adaptive run**. Finish an adaptive run. | a run of the mode "adaptive" | right |
| `kind-drill` | **First drill**. Finish a run of a drill. | a run of the mode "drill" | right |
| `kind-dictation` | **First dictation**. Finish a dictation. | a dictation run | right |
| `dictation-25` | **Twenty-five dictations**. Finish 25 dictations. | 25 dictation runs | right |
| `dictation-both` | **Words and sentences**. Finish a dictation of words and one of sentences. | a dictation of words and one of sentences | right |
| `kinds-10` | **Ten kinds of typing**. Finish runs of 10 different kinds. | runs of 10 different modes | right |
| `kinds-20` | **Twenty kinds of typing**. Finish runs of 20 different kinds. | runs of 20 different modes | right |

### More modes

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `puzzle-proverb-1` | **Proverbs: a first run**. Finish a run of proverbs. | a run of the mode "proverb" | right |
| `puzzle-proverb-25` | **Proverbs: 25 runs**. Finish 25 runs of proverbs. | 25 runs of the mode "proverb" | right |
| `puzzle-proverb-best` | **Proverbs at 50 wpm**. Set a best of 50 wpm or more for proverbs. | a best for "proverb" (puzzleBests, any choice) at 50 wpm or more | right |
| `puzzle-riddle-1` | **Riddles: a first run**. Finish a run of riddles. | a run of the mode "riddle" | right |
| `puzzle-riddle-25` | **Riddles: 25 runs**. Finish 25 runs of riddles. | 25 runs of the mode "riddle" | right |
| `puzzle-riddle-best` | **Riddles at 40 wpm**. Set a best of 40 wpm or more for riddles. | a best for "riddle" (puzzleBests, any choice) at 40 wpm or more | right |
| `puzzle-numbers-1` | **Numbers and dates: a first run**. Finish a run of numbers and dates. | a run of the mode "numbers" | right |
| `puzzle-numbers-25` | **Numbers and dates: 25 runs**. Finish 25 runs of numbers and dates. | 25 runs of the mode "numbers" | right |
| `puzzle-numbers-best` | **Numbers and dates at 40 wpm**. Set a best of 40 wpm or more for numbers and dates. | a best for "numbers" (puzzleBests, any choice) at 40 wpm or more | right |
| `puzzle-morse-1` | **Morse code: a first run**. Finish a run of Morse code. | a run of the mode "morse" | right |
| `puzzle-morse-25` | **Morse code: 25 runs**. Finish 25 runs of Morse code. | 25 runs of the mode "morse" | right |
| `puzzle-morse-best` | **Morse code at 30 wpm**. Set a best of 30 wpm or more for Morse code. | a best for "morse" (puzzleBests, any choice) at 30 wpm or more | right |
| `puzzle-blank-1` | **Fill in the blank: a first run**. Finish a run of Fill in the blank. | a run of the mode "blank" | right |
| `puzzle-blank-25` | **Fill in the blank: 25 runs**. Finish 25 runs of Fill in the blank. | 25 runs of the mode "blank" | right |
| `puzzle-blank-best` | **Fill in the blank at 50 wpm**. Set a best of 50 wpm or more for Fill in the blank. | a best for "blank" (puzzleBests, any choice) at 50 wpm or more | right |
| `puzzle-all` | **Every mode on More modes**. Finish a run of each of the five modes on More modes. | a run of each of the 5 modes on More modes | right |

### Languages and layouts

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `lang-2` | **A second language**. Type from the word lists of two languages. | runs from the word lists of 2 languages | right |
| `lang-3` | **Three languages**. Type from the word lists of three languages. | runs from the word lists of 3 languages | right |
| `lang-5` | **Five languages**. Type from the word lists of five languages. | runs from the word lists of 5 languages | right |
| `lang-10` | **Ten languages**. Type from the word lists of ten languages. | runs from the word lists of 10 languages | right |
| `script-cyrillic` | **Cyrillic**. Finish a run in the Cyrillic alphabet. | a run whose text is in the Cyrillic alphabet | right |
| `script-greek` | **Greek**. Finish a run in the Greek alphabet. | a run whose text is in the Greek alphabet | right |
| `lang-rtl` | **Right to left**. Type from the word list of a language written right to left. | a run from an Arabic, Persian, Urdu or Hebrew list | right |
| `code-3` | **Three programming languages**. Type from the code lists of three programming languages. | runs from 3 code lists | right |
| `code-10` | **Ten programming languages**. Type from the code lists of ten programming languages. | runs from 10 code lists | right |
| `layout-2` | **A second layout**. Type on two keyboard layouts. | runs on 2 keyboard layouts | right |
| `layout-3` | **Three layouts**. Type on three keyboard layouts. | runs on 3 keyboard layouts | right |
| `touch-run` | **On a touch screen**. Finish a run on a touch screen. | a run on a touch screen | right |

### Rules and modifiers

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `rule-strict` | **Strict rules**. Finish a run under the Strict rules. | a run under the Strict rules | right |
| `rule-expert` | **Expert rules**. Finish a run under the Expert rules. | a run under the Expert rules | right |
| `rule-master` | **Master rules**. Finish a run under the Master rules. | a run under the Master rules | right |
| `master-60` | **Master at 60 wpm**. Reach 60 wpm in a run under the Master rules. | a fair run under Master at 60 wpm or more | fixed: Read every run kept, flagged runs included, though a flagged run counts toward nothing. Reads the runs not flagged. |
| `extras-both` | **Punctuation and numbers**. Finish a test with both Punctuation and Numbers on. | a test with both Punctuation and Numbers on | right |
| `mods-1` | **First modifier**. Finish a run with a test modifier on. | runs with 1 different test modifiers (by id) | right |
| `mods-5` | **Five modifiers**. Finish runs with 5 different test modifiers. | runs with 5 different test modifiers (by id) | right |
| `mods-15` | **Fifteen modifiers**. Finish runs with 15 different test modifiers. | runs with 15 different test modifiers (by id) | right |

### Ranked

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `ranked-1` | **First ranked run**. Finish a ranked run, a duel, or a race. (with accounts) | 1 ranked runs, duels or races | right |
| `ranked-10` | **Ten ranked runs**. Finish 10 ranked runs, duels, or races. (with accounts) | 10 ranked runs, duels or races | right |
| `ranked-50` | **Fifty ranked runs**. Finish 50 ranked runs, duels, or races. (with accounts) | 50 ranked runs, duels or races | right |
| `ranked-100` | **A hundred ranked runs**. Finish 100 ranked runs, duels, or races. (with accounts) | 100 ranked runs, duels or races | right |
| `ranked-clean` | **A clean ranked run**. Finish a ranked run, a duel, or a race at 100% accuracy. (with accounts) | a ranked run at 100% accuracy | right |
| `ranked-80` | **Ranked at 80 wpm**. Reach 80 wpm in a ranked run, a duel, or a race. (with accounts) | a ranked run at 80 wpm or more | right |

### Skyline Guard

| Id | Achievement | Condition | Verdict |
| --- | --- | --- | --- |
| `skyline-20` | **First defense**. Shoot down 20 words in one round of Skyline Guard. | 20 words shot down in one round of Skyline Guard | right |
| `skyline-80` | **Night watch**. Shoot down 80 words in one round of Skyline Guard. | 80 words shot down in one round of Skyline Guard | right |
| `skyline-sprint-60` | **Sprint guard**. Shoot down 60 words in one Sprint round of Skyline Guard. | 60 in one Sprint round of Skyline Guard | right |
| `skyline-combo-30` | **Unbroken watch**. Reach a combo of 30 in Skyline Guard. | a combo of 30 in Skyline Guard | right |
| `skyline-total-1000` | **A thousand words shot down**. Shoot down 1,000 words in all in Skyline Guard. | 1,000 words shot down in all in Skyline Guard | right |
| `skyline-all-modes` | **Both watches**. Finish a round in each of the two modes of Skyline Guard. | a round in each mode of Skyline Guard | right |
