# XP that measures skill

A study and plan, written on 7 November 2026, from the owner's request of the same day:

> How do we currently evaluate XP points awarded and levels? Surely we can build a mathematical model using a player's stats and the stats we use and the things they do on the website that actually tells them, with XP points and whatnot, what they are actually progressing at. Can't we tie XP to per-character speed and accuracy and word list mastery and speed, etc.? Let me know what a good plan would be to implement this. User regression should lose XP as well as gain if they progress.

**Scope.** How XP and levels work today, what the site already measures, a model that turns those measurements into XP and levels that can go down as well as up, a working prototype of its math, and a plan. Nothing on the site changes with this note.

**How it was checked.** The code on branch `task/xp-model`, from `main` at cdd1a65. Everything in section 1 is by reading, with file and line. The prototype is `scripts/xp-model/`: `model.mjs` is the math, `sim.mjs` a synthetic typist, `simulate.mjs` prints the tables in section 5, and `check.mjs` holds the model to 48 promises (`npm run xp-model`). It runs in Node and imports the site's own `layouts.js`, `metrics.js` and `xp.js`, so "today's XP" in the tables is the real rule, not a copy. There is no exported profile in the repository's fixtures, so the model was run on made-up histories whose truth is known; section 5 says how close it gets.

---

## The owner's decisions (7 November 2026), and what shipped

The owner answered section 9 the same day, and the model shipped all at once, with no period beside the old XP (question 12). Where an answer differs from my recommendation it is marked.

1. The results card always shows the change, gain or loss, with a plain reason when one is clear (differs: I recommended hiding changes inside the wobble). The reason comes from `runReport` and `reasonLine` in `engine/skill.js`: a hand and row that was slower or faster than usual, the misses, or the pace.
2. No decay while away; stats say "Last measured N days ago".
3. Skill only. Effort stays visible as time typed, streaks and achievements.
4. Levels per track (layout and kind of input); the menu and public profile show the one used most in the last 30 days, and stats lists the others.
5. A level is a 5 wpm band of effective speed, kept until 2 wpm under its floor (the prototype's hold was 1 wpm; 2 is what shipped).
6. The old XP is removed entirely, with no "practice points" (differs). Schema 8 strips `lifetime.xp`, every day's `xp` and the same in sync's base; the sync fold and a backup import strip it too; the public summary drops it, and the Worker drops it from anything published before.
7. Mastery targets the next level's floor (differs: I recommended a fixed 40 wpm). XP's key and word parts therefore do not use the target: they are each key's and each word's own effective speed, so XP cannot dip at a level-up. Mastery is a display measure.
8. 30 seconds is the shortest run that sets the pace.
9. Assisted runs feed nothing, all five assists alike (differs: I recommended timing only for two of them).
10. The public profile names the layout with the level ("Level 13 on QWERTY (US)"), as `skill: { level, xp, layout, input }` in the summary, checked by the Worker against the site's layout list.
11. A touch screen is its own track, labeled "on a touch screen".
12. All at once.

Also built: the level-ladder achievements (plans/achievements.md), on the highest level ever reached (`skill.peak`), at levels 3, 5, 9, 13, 17, 21, 25 and 31.

What shipped differs from section 3 in three more ways, each found while building: XP is `100 × effective wpm + 10 × the average key's effective wpm + 10 × the average word's effective wpm + 5 × consistency` (parts that never depend on the level, for decision 7); the day readings (`skill.days`, 120 days) store the hand-and-row times the stats page compares a month apart; and a track keeps at most 400 pairs, a profile at most 12 tracks. The code is `src/assets/js/engine/skill.js` (with `skill-summary.js`, the part every page needs, and `skill-ref.js`, which fetches a language's 1k list); its gate is `scripts/check-skill.mjs`. The prototype in `scripts/xp-model/` stays as the study's record, with the old rule kept beside it in `old-xp.mjs`.

## In short

**Today.** XP counts practice. A run earns about one point per correct word, scaled by accuracy, up to double on a long streak, plus 50 for the first run of the day (`src/assets/js/engine/xp.js`, lines 12 to 14 and 82 to 94). Speed is left out on purpose. Nothing is ever taken away, and nothing caps it: the "hourly cap" in the stats audit is about an activity map, not XP. A level needs 49 more XP than the one before it. So XP and level measure how much someone has typed, and a typist who has not improved in two months climbs from level 8 to level 31 in the prototype.

**The proposal in six lines.**

1. Keep, for each keyboard layout and each kind of input (keyboard or touch screen), a small table of how fast and how accurately the person types each key and each pair of keys, over their recent presses. About 20,000 characters per well-used table.
2. From that table, predict their speed on a fixed reference text in their language, with each mistake charged the time it takes to fix. Call it the **effective speed**. It rises when they get faster and falls when they get slower, whatever text they chose to practice on.
3. **Levels** are bands of effective speed, one every 5 wpm: level 13 is 60 to 65 wpm. A level is kept until the speed is 2 wpm under it, so it does not flicker.
4. **XP** is 100 times the effective speed, plus up to 1,000 for key mastery (letters, digits and punctuation solid at 40 wpm), up to 1,000 for mastery of the language's 1k word list, and up to 500 for consistency. It goes down when skill goes down.
5. One awful run counts for about a third, so it costs about 2% of XP, and the next ordinary run wins most of it back. Time away costs nothing: nothing in the model reads the clock.
6. Typing easy words over and over, or only short sprints, rates lower than honest practice, not higher. Two devices fold to the same table with the rule sync already uses for the adaptive model.

**What I need from you** is in section 9: twelve questions, each with options and a recommendation. The big ones are whether effort should still earn anything (I recommend no: time typed, the streak and achievements already show effort), what happens to the XP people have now (I recommend keeping it, labeled as practice points earned before the change), and whether a loss shows on the results card (I recommend yes, but only when it is larger than a run's normal wobble).

---

## 1. How XP and levels work today

### 1.1 The rule

`src/assets/js/engine/xp.js`, the comment at lines 10 to 22:

```
xp = round(correctChars / 5 * accuracy)          accuracy 0..1
     times a streak multiplier 1 + min(streakDays, 100) / 100
     plus 50 for the first run of a local day
```

and the code, lines 82 to 94:

```js
export function xpBreakdown(result, profile, now = new Date()) {
  const zero = { xp: 0, base: 0, multiplier: 1, bonus: 0, streakDays: 0 };
  if (!result || result.failed || result.suspect) return zero;
  const correct = Math.max(0, Number(result.correctChars) || 0);
  const acc = Math.min(1, Math.max(0, (Number(result.accuracy) || 0) / 100));
  const base = Math.round((correct / 5) * acc);
  const streakDays = streakForRun(profile, now);
  const multiplier = 1 + Math.min(streakDays, STREAK_CAP) / 100;
  const day = profile && profile.daily && profile.daily[localDayIso(now)];
  const firstToday = !(day && Number(day.xp) > 0);
  const bonus = firstToday && base > 0 ? DAILY_BONUS : 0;
  return { xp: Math.round(base * multiplier) + bonus, base, multiplier, bonus, streakDays };
}
```

The file says plainly what it measures (lines 3 and 16 to 20): "XP is a measure of practice, not of skill", and "Speed is deliberately absent: ten minutes at 30 wpm earns what five minutes at 60 earns."

`streakForRun` (lines 54 to 62) reads the streak one run early, so a person back from a week off is paid at a one-day streak, not the one they broke.

### 1.2 What earns it

- **Every saved run, of any kind.** Tests, and all practice: lessons, drills, challenges, adaptive, zen, books typed, your texts, poems, idioms, parables, Practice my mistakes, and "Type this test" from a shared run (`share/ghost.js` calls the same recorder). The test rules say so (`engine/test-rules.js`, lines 9 to 11): practice "counts for stats, XP and streaks as before".
- **Not** a flagged run (over 285 wpm, `typing-engine.js` line 1024), which is listed but earns nothing (`session-recorder.js` lines 275 to 278, the owner's decision of 15 October).
- **Not** a failed run, which is never recorded (`session-recorder.js` lines 115 to 120).
- **Not** a run ended early with fewer than 20 keystrokes or 5 seconds of typing, which is failed as "short" (`typing-engine.js` lines 25, 26 and 997 to 998).
- **Not** reading mode (`engine/reading.js` line 4), and **not** the games, which keep their own `gameStats`.
- The 50-point bonus goes to the first run of the local day that earns anything (`xp.js` lines 72 to 81). Two devices used on the same day before a sync can each pay it once; the comment calls that "a bounded, honest overcount".

### 1.3 Caps

There is no cap on XP per run, per hour or per day. The only caps are the streak the multiplier counts (100 days, `xp.js` line 38) and the server's clamp on a published profile: XP at most 1e9, level at most 10,000 (`workers/api/src/profile/routes.ts` lines 52 to 53).

The brief mentions an hourly cap in the stats audit notes. That is finding B10 of `notes/stats-audit.md` (lines 86 to 90), and it is the opposite: `profile.hourly`, an activity map of runs per local hour, grows forever and is capped nowhere. It has nothing to do with XP.

### 1.4 Levels

`xp.js` line 44: level L needs `49 (L - 1) + 100` XP to reach L + 1, so the XP to reach level L is `100 (L - 1) + 24.5 (L - 1)(L - 2)`. `levelFor` (lines 110 to 118) solves the quadratic rather than counting. Level 2 is 100 XP, level 10 is 2,664, level 20 is 10,279, level 30 is 22,794 and level 50 is 62,524. A level never goes down, because XP never does.

### 1.5 Where it is kept, and how it syncs

- `lifetime.xp` and `daily[day].xp`, written inside the recorder's save so a run the browser has no room for adds nothing (`session-recorder.js` lines 256 to 273 and 287). A day or lifetime that never earned XP has no `xp` key at all.
- The run record itself does not store its XP.
- Sync treats XP as an additive sum: each device uploads only its own contribution (`sync/merge.js` lines 77 to 101: `ADDITIVE.daily` with `xp` as a sparse sum, and `LIFETIME_SUMS`).

### 1.6 Where it shows

| Place | What it says | Code |
|---|---|---|
| Results card, inside Details | "+37 XP", "New level.", "Level 4 · 120 of 247 XP to level 5", a bar, and the breakdown in a tooltip ("48 for correct words at this accuracy, ×1.10 for a 10-day streak, +50 for the first run today."). A flagged run: "No XP. This run was flagged as unusual, so it earns nothing." | `stats/xp-view.js` lines 38 to 52; `pages/practice-boot.js` lines 3581 and 3634 |
| Stats page, a strip under the tiles | Level, "1,234 XP · 120 of 247 XP to level 5", a bar, and "37 XP earned today." or "No XP yet today. The first run of the day earns 50 extra." | `src/stats.njk` lines 82 to 93; `pages/stats-boot.js` lines 77 to 95 |
| Menu, beside Stats | "12-day streak, level 4, best 64 wpm" | `nav.js` lines 241 to 258 |
| Public profile (off by default) | Level tile with bar, XP tile, "244 of 345 XP to level 7", labeled "As recorded in the owner's browser" | `engine/public-summary.js` lines 61 to 117; `src/u.njk` lines 76 to 85; `pages/u-boot.js` lines 113 to 122 |
| Link preview of a public profile | "Level 6 · 1,234 XP · 3-day streak · best 81 wpm (60 s)" | `lib/og/u-meta.js` lines 98 to 100 |
| Settings and privacy page | "your level and XP, your current streak, ..." | `src/settings.njk` line 1495; `src/privacy.md` line 90 |

Leaderboards do not show level or XP. No achievement reads XP or level today; the achievements plan lists "levels: a ladder on XP levels" as work to come (`plans/achievements.md` line 100).

### 1.7 The gates that pin it

- `scripts/check-xp.mjs`: sections A to E hold the level formula, the per-run rule, the streak, the recorder and the public summary to their numbers.
- `scripts/check-public-profile.mjs`: the summary's six keys, "244 of 345 XP to level 7", the link-preview description, and the settings sentence (line 397).
- `scripts/check-sync-merge.mjs` lines 197 to 214: XP counted once across devices.
- `scripts/check-stats-numbers.mjs` (`#stats-level`), `scripts/check-results-card.mjs` (`#tt-xp`), `scripts/check-achievements.mjs` line 119 (no XP for a flagged run), and `scripts/check-share-copy.mjs` line 264 (the privacy sentence).

### 1.8 What that adds up to

XP today is volume times accuracy times attendance. It cannot tell a person whether they are getting better. The prototype makes the point with the real `xp.js` (section 5): a typist steady at 70 wpm for 60 days goes from level 8 to level 31 and is still earning about 500 XP a day; a typist who slows from 60 to 42 wpm keeps climbing; and a typist who types the same eight easy words for two months earns as much as one who practices honestly. That is the honest description in the code. It is not what the owner wants the number to say.

---

## 2. What the site already keeps that measures skill

| Data | What it holds | Size and how long | Sync rule | Use for skill |
|---|---|---|---|---|
| `perKey` | Per character: presses, misses, total time | A sliding window of about 200 presses per key (`adaptive.js` lines 20 and 44 to 56) | One entry per key: the one with more presses, then the newer (`merge.js` lines 199 to 221) | Good, but one table per profile, mixing layouts and devices. Entries written before 1 November are still skewed until refilled (stats audit B1). |
| `perBigram`, `perTrigram` | The same per pair and per three characters | About 100 and 60 presses; at most 600 trigrams (`limits.js` line 58) | As above | Pairs are the heart of the model below. |
| `perFinger`, `perCharDetail` | Lifetime sums per finger and per character, with the last time each character was seen and missed | Grow forever | Summed across devices | Lifetime averages: too slow to show change. |
| `missedWords` | Per word: times missed, last missed, since when | Top 500 by a recency-weighted count (`limits.js` line 54). Words from your texts are marked and never uploaded. | Union, with resets | A word missed lately is not mastered. |
| `sessions` | The last 1,000 runs (500 when the browser is short of room): wpm, raw, accuracy, consistency, characters, mode, word list (`lang`), layout, rule, extras, modifiers, flagged, why no best | About 440 characters each (`limits.js` lines 13 to 28) | Union by id | Run-level trend and consistency. No device kind, no per-key data. |
| `testBests` | The best run per setup (mode, length, word list, extras, rule, layout) | Forever | Better whole record | A ceiling, not a level: a best never goes down. |
| `lifetime` | Runs, characters, correct characters, time typed, best test speed and accuracy, streak, XP | Forever | Sums and bests | Effort. |
| `daily`, `hourly` | Runs, time and characters per local day and hour; XP per day | Forever, uncapped (stats audit B10) | Summed | Effort and when. |
| `lessonResults`, `sessionsByLesson`, `lessonBests`, `challengeBests` | Every lesson run (wpm, accuracy, time, misses, passed at 18 wpm and 90%, `course.js` lines 53 to 55) | 1,000 rows; 200 ids per lesson | Union | Course progress. |
| `corpusProgress`, `bookProgress` | Which quotes, idioms and poems were typed; where each book is | Forever | Union | Breadth. |

**What is not kept.** No per-word speed: the engine works out each word's speed and a keystroke log for every run (`typing-engine.js` lines 1031 to 1037) and the results card and replay use them, but the profile does not. No per-layout or per-device model. No device kind on a run (whether a keyboard was attached is a device preference, `merge.js` `DEVICE_PREFERENCES`). Word list use is only the `lang` on each of the last 1,000 runs.

---

## 3. The proposed model

### 3.1 What it measures

One question: **how fast and how accurately could this person type ordinary text in their language, today, on this layout?** The answer is the effective speed: the speed the table predicts on a fixed reference text, with every mistake charged the time it takes to fix it (four keystrokes' worth: the wrong key, a backspace, the right key, and about one more to notice).

Everything else is a view of the same table: which keys and pairs are slow or missed, which hand and row is getting faster, what share of a word list is mastered.

### 3.2 Why this method

| Approach | What it needs | Fit for a browser-only site |
|---|---|---|
| Elo or Glicko against text difficulty | A difficulty rating for each text, learned from many people's results | Poor. Nothing about one person is shared with the server by default, so there is no population to rate texts against. Rating texts from the person's own data is circular. Glicko's one useful idea, that uncertainty grows while someone is away, is kept below as a note beside the level, not as a loss. |
| Item response models | The same: item parameters calibrated on a population | Poor, for the same reason. |
| An average of recent run speeds | The runs already kept | Simple, but it rewards easy texts and short sprints, and it cannot say which keys improved. |
| Personal bests | Already kept | A best never goes down, so it cannot show regression. |
| **A table of keys and pairs, each a sliding window of recent presses, with cautious priors where evidence is thin, read against a fixed reference text** | Each run's keystrokes, which the engine already has | **Chosen.** It is local, explainable in a sentence, cheap (a few thousand numbers), mergeable by the rule sync already uses, and it measures the person against a fixed yardstick rather than against whatever they chose to type. |

### 3.3 The table

One table per **track**: a keyboard layout and a kind of input, such as `qwerty|keyboard` or `dvorak|touch`. A phone's thumbs and a desk keyboard's fingers are different skills, and a person learning Colemak should not lose their QWERTY level while they do.

Each table has three levels, each a sliding window in which the newest presses count most (the same window `adaptive.js` has used since 1 November):

- **Pace:** the person's time for an average key, and their miss rate, over their last 3,000 presses (about ten one-minute runs at 60 wpm). This is what moves when they get faster or slower.
- **Keys:** each key's time relative to the run it was typed in, and its misses relative to the pace. "e" at 0.8 of your pace, "q" at 1.6. About 200 presses each.
- **Pairs:** each pair's time relative to its second key, and its misses likewise. "ed" at 0.9 of your "d". About 100 presses each.

Why relative, not plain times: a pair like "xq" is typed a few times a month. Kept as a plain time, it would hold whatever speed the person had when they last typed it, and the first version of the prototype trailed a learner's real speed by 5 wpm at day 60 for exactly that reason. Kept as a ratio, it holds only what is particular to the pair, which changes slowly, and takes its speed from the pace, which follows the person within a few days. Measuring each key against its own run rather than against the long pace keeps a fast or slow day out of the ratios: a good day moves the pace once, and nothing else.

Where evidence is thin, each estimate leans on a cautious prior: a key never typed is taken to be 50% slower than the person's pace and missed twice as often; a pair never typed, 10% slower than its key. Four presses of evidence weigh as much as the prior (forty for misses, which are rare). This is what makes the model hard to game: keys and pairs the person never types stay at the cautious guess.

### 3.4 The readings

- **Effective speed**, in wpm, on the reference text of the person's language: its 1k word list read as running text, the word at rank r weighted 1/r, which is roughly how often words of that rank turn up in prose. With an uncertainty band from the amount of evidence.
- **Accuracy** on the same reference.
- **Key mastery**, 0 to 100%: for each key, how close its time is to the time a key takes at 40 wpm, times how rarely it is missed, times how much evidence there is. Letters count 70%, digits 15%, common punctuation 15%. Also a count of **solid keys**: at 40 wpm or faster, missed 5% of the time or less, on 20 presses or more.
- **Word list mastery**: the share of a list's words the table predicts at 40 wpm or faster and at 95% accuracy or better, with every pair in the word seen at least five times, and not missed in the last 14 days. Computed for any list in the language, from the same table: "Mastery of English 1k: 86%" and "English 5k: 41%" cost nothing extra to show.
- **Consistency**: the average of counted runs' consistency, newest weighted most.
- **Where the change is**: the average key time per hand and row, compared with a week or a month before, said in words when it moved by more than 5%: "Your right hand's top row is getting faster: 341 ms to 272 ms a key."

### 3.5 XP and levels

```
XP = 100 × effective wpm          (60 wpm is 6,000)
   + 1,000 × key mastery          (up to 1,000)
   + 1,000 × English 1k mastery   (up to 1,000; the language's 1k list)
   + 5 × consistency              (up to 500)
```

Speed dominates on purpose: it is what people mean by getting better, and it already includes accuracy through the cost of mistakes. The other three reward breadth (digits and punctuation, the whole word list) and steadiness, and give a person something that moves while their speed is on a plateau. The weights are parameters; section 9 asks about them.

**Levels** are effective speed in bands of 5 wpm: level 1 is under 5 wpm, level 9 is 40 to 45, level 13 is 60 to 65, level 25 is 120 to 125. A level means one thing for everyone on the same language: "Level 13: about 60 wpm on everyday English, mistakes included." It rises the moment the speed crosses the band, and falls only when the speed is 2 wpm under the band's floor, so a typist sitting on a boundary does not flicker between two levels. A new track shows no level until it has 800 presses in runs of 30 seconds or longer: about four one-minute runs.

### 3.6 Down as well as up, damped

- **Regression costs XP.** The pace window is about ten runs, so a real slowdown shows within a few days. In the prototype, a typist who slows from 60 to 42 wpm loses 1,600 XP and two levels, and the reading stays within 2.5 wpm of the truth all the way down and back up.
- **One bad run does not crash it.** Before a run is added, it is compared with what the table predicts for that very text. A run further off than ordinary runs ever are (twice the usual spread, which is about 12%) counts for less: weight 2 / z, where z is how many spreads off it is. A run with the cat on the keyboard counts for about a third. In the prototype it costs 2.3% of XP instead of 7%, and never a level; three in a row cost 10% and one level. Damping is symmetric: a freakishly good run is damped the same way. Ordinary runs count in full.
- **Time away costs nothing.** The table is changed only by runs, and nothing in a reading looks at the clock. The first runs back after a long break are usually slower and cost some XP, which comes back as the speed does; that is a true account of being rusty. The page says "Last measured 60 days ago" beside a level that has not been measured for a while (the useful part of Glicko's idea).
- **Ordinary wobble.** A typist on a plateau sees XP move by about 60 after a typical run, and by 140 or more one run in ten, on about 8,700 (0.7% and 1.6%). Section 9, question 1, asks how the results card should show changes that small.

### 3.7 Effort

The owner's request is that XP show progress. Effort is already on the site three ways: time typed and runs per day (the calendar), the streak, and achievements. Three options for XP itself, with the trade-offs:

1. **None (recommended).** XP is skill only. Clear, honest, and impossible to farm. A person on a plateau sees XP hold still; the key and word list mastery parts give them something to move.
2. **A separate practice total** that only grows: today's XP, renamed "practice points". Two numbers to explain, and the old one keeps its farming problem, but nothing anyone has earned disappears.
3. **A small effort share inside XP**, capped per day (for example 1 point a minute, at most 30 a day). It blurs the meaning: a person losing skill would see XP rise on a long practice day.

### 3.8 Gaming

| Trick | What happens | Shown in |
|---|---|---|
| The same easy words over and over | The keys and pairs never typed stay at the cautious guess, and the word list mastery stays near zero. Rates a level and 1,800 XP below honest practice at the same true skill. | Section 5, table E |
| Short sprints, faster than anyone keeps up | Runs under 30 seconds teach the table which keys are hard (ratios within a run are the same in a sprint) but set no pace. Sprints alone earn no level; mixed with one-minute runs they rate at the one-minute speed. Without the rule, sprints rated two levels high. | Table E; `check.mjs` F |
| Very short runs | Runs under 10 seconds feed nothing. | `check.mjs` A |
| Flagged runs (over 285 wpm), failed runs | Feed nothing, as today. | `check.mjs` A |
| Assists (forgive errors, space skips words, ignore capitals, skip punctuation, lazy mode) | An assisted run feeds nothing: its misses do not mean what misses mean. The same line the public bests draw (`public-summary.js` lines 65 to 75). | `check.mjs` A |
| Test modifiers (backward, mirror and the rest) | Feed nothing: they change what a key is. | `check.mjs` A |
| Typing slowly on purpose, to gain later | Possible, and pointless: the gain only recovers what was given up, and there is nothing to farm. | |
| Editing the profile, or a script that types | Possible in any browser-only number, as today. A public profile already labels these numbers "As recorded in the owner's browser"; only replayed leaderboard runs are verified. | |

### 3.9 Fairness

- **Layouts.** One track per layout, so each layout has its own level. A layout's key positions do not enter the reading at all: the reference is the language's text, the same for everyone typing it.
- **Languages.** The table is per layout, not per language, but the reference is per language: the same table read against Spanish 1k gives a Spanish effective speed. A person who types both sees both, at no extra cost. Lists without a language (code, capitals, numbers) feed the table and are read against the profile's main language.
- **Input methods.** Runs typed through an input method (composition events, as for Vietnamese Telex) feed nothing in this version, because one keystroke there is not one character.
- **Phones.** A touch screen is its own track, labeled as such, so a phone does not drag a desk level down or a desk lift a phone level.
- **Assists for access.** A person who needs an assist sees no level from assisted runs. Section 9, question 9, asks whether assisted runs should feed timing only, so they still get one.

### 3.10 Sync

Each track folds by the rule `sync/merge.js` already uses for the adaptive model (rule 2, lines 199 to 221): for the pace, each key and each pair, take the entry with more presses behind it, then the one typed later, then the smaller as text. The prototype shows the fold is idempotent, commutative and associative byte for byte (`check.mjs` G), so devices that have seen each other hold the same table and show the same XP and level. Nothing is summed, so nothing can be counted twice. Once both devices' windows are full, the pace follows whichever device typed last, which is the honest answer to "how fast are you now".

The day-by-day readings the stats page compares against (section 7, phase 2) fold by last writer per day and track.

### 3.11 Size and privacy

A well-used track stores in about 21,000 characters (511 pairs, six rounded numbers each). A pair cap of 400 and four numbers an entry would about halve that. Two such tracks would add 3 to 7% to a well-used profile, which is already about 600,000 characters (`limits.js` lines 13 to 22). All of it stays in the browser and syncs only to the person's own account, like the adaptive model. Nothing new is public; section 9, question 10, asks whether a public profile should say which layout its level is on.

---

## 4. What the person would see

All copy below follows `plans/copy.md`: no speaker on labels and messages, "run" never "session", "stats", "wpm" after a number. Every number is the prototype's own output: the learner of table A at runs 161, 202, 203 and 240, and the regressing typist of table C at run 99. The line about the run comes from `runLine()` in `model.mjs`: how much slower or faster the run was than the table expected for that very text. It is shown only when it agrees with the direction XP moved (an XP change also carries the oldest evidence leaving the window, so now and then a slightly fast run still loses a little).

**Results card, inside Details, as today**, with question 1 answered (b).

A gain larger than a run's normal wobble:

> **XP** 6,606, up 178 since your last run. This run was 21% faster than your recent pace. Level 10: 45 to 50 wpm, on QWERTY.

A loss larger than the wobble:

> **XP** 7,377, down 127 since your last run. This run was 20% slower than your recent pace. One run moves XP only a little; a few runs in a row show a real change. Level 12: 55 to 60 wpm, on QWERTY.

A change inside the wobble:

> **XP** 6,617, about the same as your last run. Level 10: 45 to 50 wpm, on QWERTY.

A new level, on the card's face as well as in Details:

> New level: 10. Your effective speed on everyday English is now 45 wpm or more, mistakes included.

A flagged, assisted or modified run:

> No change to XP. Runs with assists count toward your stats but not your level.

A new track:

> Level after a few more runs on Dvorak: about four one-minute runs.

**Stats page, the strip under the tiles becomes a section, "Level and XP":**

> **Level 10** · 48.9 wpm effective speed on everyday English, mistakes included, on QWERTY. 1.1 wpm to level 11.
>
> **6,726 XP**: 4,891 for speed, 688 for keys, 756 for English 1k, 391 for consistency.
>
> In the last month:
> - Your right hand's top row is getting faster: 341 ms to 272 ms a key.
> - Your right hand's bottom row is getting faster: 338 ms to 273 ms a key.
> - Mastery of English 1k: 94% (939 of 1,000 words at 40 wpm and 95% accuracy).
> - Solid keys at 40 wpm: 23 of 26 letters, 0 of 10 digits, 1 of 11 punctuation keys. Slowest letters: z, p, q.
>
> A chart of XP by day, and of effective speed by day, with level bands drawn behind.
>
> How this works: your level is the speed you would type everyday English at, worked out from the last few thousand keys you pressed on this layout, with each mistake counted as the time it takes to fix. It goes up when you get faster and down when you get slower. It does not change while you are away.

Every count in it is computed from the data, as `CLAUDE.md` requires. The four parts are rounded so they add up to the total (the largest remainder takes the odd point).

**Menu line:** unchanged in shape: "12-day streak, level 10, best 64 wpm". The level is the track used most in the last 30 days (question 4).

**Public profile:** the Level and XP tiles stay. The sentence "XP · 120 of 247 XP to level 5" becomes "48.9 wpm effective, 1.1 wpm to level 11". If the owner agrees to question 10, "on QWERTY" follows the level.

---

## 5. What the prototype shows

Generated by `node scripts/xp-model/simulate.mjs`, seeded, so the same on every machine. "True wpm" is the made-up typist's real effective speed on the reference text, worked out exactly from the parameters it was given. "Runs' wpm" is the plain average of the runs' own net speeds over the last 20, as the stats page's trend draws it. "Today's XP" and "Today's level" are the real `engine/xp.js` applied to the same runs, day by day, with the streak and the daily bonus.

### A. A learner who improves

Four one-minute runs a day for 60 days (the first ten days, 30-second runs). True effective speed climbs from 18 to about 53 wpm, quickly at first. The right hand improves a little faster than the left. From run 120, one run in five has punctuation and numbers.

| Run | Day | True wpm | Runs' wpm (last 20) | Effective wpm | Level | XP | Change | Today's XP | Today's level | 1k mastery | Solid letters |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 20 | 5 | 22.3 | 21.2 | 15.7 ± 0.3 | 4 | 2,143 |  | 465 | 4 | 0% | 0 of 26 |
| 40 | 10 | 28.3 | 27.4 | 19.7 ± 0.3 | 4 | 2,680 | +537 | 1,006 | 6 | 0% | 0 of 26 |
| 60 | 15 | 33.2 | 33.6 | 25.6 ± 0.3 | 6 | 3,521 | +841 | 1,995 | 8 | 0% | 0 of 26 |
| 80 | 20 | 37.2 | 38.2 | 31.4 ± 0.3 | 7 | 4,328 | +807 | 3,127 | 10 | 0% | 3 of 26 |
| 100 | 25 | 40.4 | 41.5 | 36.1 ± 0.4 | 8 | 4,998 | +670 | 4,373 | 12 | 8% | 7 of 26 |
| 120 | 30 | 42.9 | 44.4 | 40.7 ± 0.4 | 9 | 5,613 | +615 | 5,739 | 14 | 52% | 15 of 26 |
| 140 | 35 | 45.0 | 45.2 | 42.0 ± 0.4 | 9 | 5,849 | +236 | 7,174 | 16 | 73% | 15 of 26 |
| 160 | 40 | 46.7 | 47.2 | 44.7 ± 0.4 | 9 | 6,211 | +362 | 8,704 | 18 | 84% | 17 of 26 |
| 180 | 45 | 48.0 | 49.2 | 47.1 ± 0.5 | 10 | 6,505 | +294 | 10,340 | 20 | 90% | 21 of 26 |
| 200 | 50 | 49.1 | 49.0 | 46.8 ± 0.5 | 10 | 6,403 | -102 | 12,015 | 21 | 91% | 23 of 26 |
| 220 | 55 | 49.9 | 51.2 | 49.8 ± 0.5 | 10 | 6,826 | +423 | 13,813 | 23 | 93% | 23 of 26 |
| 240 | 60 | 50.6 | 50.6 | 48.9 ± 0.5 | 10 | 6,726 | -100 | 15,639 | 24 | 94% | 23 of 26 |

What the stats page would say at run 240, comparing with run 120:

- Your right hand's top row is getting faster: 341 ms to 272 ms a key.
- Your right hand's bottom row is getting faster: 338 ms to 273 ms a key.
- Your right hand's home row is getting faster: 269 ms to 219 ms a key.
- Mastery of English 1k: 94% (939 of 1,000 words at 40 wpm and 95% accuracy).
- Solid keys at 40 wpm: 23 of 26 letters, 0 of 10 digits, 1 of 11 punctuation keys.

The reading is cautious while evidence is thin (6 to 9 wpm under the truth in the first two weeks, when most keys have few presses) and within about 2 wpm from day 30 on. The right hand's rows are named because the made-up typist's right hand did improve faster. Today's rule puts the same learner at level 24.

### B. A typist on a plateau

Steady at 70 wpm with few mistakes, four runs a day for 60 days. Every run is scored, to show how much XP moves from one run to the next when nothing real changes.

| Run | Day | True wpm | Runs' wpm (last 20) | Effective wpm | Level | XP | Change | Today's XP | Today's level | 1k mastery | Solid letters |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 20 | 5 | 70.0 | 72.5 | 67.5 ± 0.7 | 14 | 8,192 |  | 1,729 | 8 | 56% | 22 of 26 |
| 40 | 10 | 70.0 | 72.5 | 67.8 ± 0.7 | 14 | 8,396 | +204 | 3,526 | 11 | 82% | 22 of 26 |
| 60 | 15 | 70.0 | 72.7 | 67.8 ± 0.7 | 14 | 8,441 | +45 | 5,402 | 14 | 88% | 23 of 26 |
| 80 | 20 | 70.0 | 74.2 | 70.4 ± 0.7 | 15 | 8,769 | +328 | 7,384 | 16 | 91% | 24 of 26 |
| 100 | 25 | 70.0 | 73.9 | 69.9 ± 0.7 | 15 | 8,742 | -27 | 9,431 | 19 | 93% | 24 of 26 |
| 120 | 30 | 70.0 | 72.7 | 68.9 ± 0.7 | 15 | 8,640 | -102 | 11,522 | 21 | 95% | 24 of 26 |
| 140 | 35 | 70.0 | 72.3 | 68.0 ± 0.7 | 14 | 8,569 | -71 | 13,675 | 23 | 96% | 25 of 26 |
| 160 | 40 | 70.0 | 71.7 | 66.6 ± 0.7 | 14 | 8,429 | -140 | 15,881 | 24 | 96% | 25 of 26 |
| 180 | 45 | 70.0 | 73.3 | 69.7 ± 0.7 | 14 | 8,781 | +352 | 18,206 | 26 | 96% | 25 of 26 |
| 200 | 50 | 70.0 | 71.9 | 66.5 ± 0.7 | 14 | 8,444 | -337 | 20,564 | 28 | 96% | 25 of 26 |
| 220 | 55 | 70.0 | 72.8 | 68.9 ± 0.7 | 15 | 8,747 | +303 | 23,021 | 30 | 97% | 25 of 26 |
| 240 | 60 | 70.0 | 72.5 | 68.2 ± 0.7 | 15 | 8,676 | -71 | 25,537 | 31 | 98% | 25 of 26 |

From run 41 on, the XP change after one run: median 58, 90th percentile 137, largest 243, on an XP of about 8,676. Today's XP for the same 240 runs: 25,537, level 31, and still climbing at about 497 a day.

70 wpm sits exactly on the boundary of levels 14 and 15, the worst case for a level; the 2 wpm hold keeps it to a handful of changes in 60 days. The "± 0.7" band is the evidence's uncertainty only; the reading wanders by about 1 wpm from day to day because the typist does (the made-up typist varies 5% from day to day, as people do).

### C. A typist who regresses, then recovers

Steady at 60 wpm for 20 days; then over 20 days slows to 42 wpm with twice the mistakes (an injury, a new keyboard, time away from the desk); then recovers to 58 wpm over 20 days.

| Run | Day | True wpm | Runs' wpm (last 20) | Effective wpm | Level | XP | Change | Today's XP | Today's level | 1k mastery | Solid letters |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 20 | 5 | 60.0 | 62.4 | 58.2 ± 0.6 | 12 | 7,208 |  | 1,520 | 7 | 48% | 22 of 26 |
| 40 | 10 | 60.0 | 63.9 | 58.0 ± 0.6 | 12 | 7,337 | +129 | 3,131 | 10 | 79% | 22 of 26 |
| 60 | 15 | 60.0 | 62.5 | 58.5 ± 0.6 | 12 | 7,470 | +133 | 4,772 | 13 | 86% | 22 of 26 |
| 80 | 20 | 60.0 | 61.8 | 59.5 ± 0.6 | 12 | 7,643 | +173 | 6,460 | 15 | 89% | 23 of 26 |
| 100 | 25 | 55.7 | 61.5 | 56.1 ± 0.6 | 12 | 7,297 | -346 | 8,202 | 17 | 92% | 23 of 26 |
| 120 | 30 | 51.2 | 56.4 | 50.0 ± 0.5 | 10 | 6,629 | -668 | 9,867 | 19 | 84% | 22 of 26 |
| 140 | 35 | 46.7 | 52.5 | 47.2 ± 0.5 | 10 | 6,362 | -267 | 11,487 | 21 | 90% | 24 of 26 |
| 160 | 40 | 42.2 | 49.3 | 43.8 ± 0.4 | 10 | 6,010 | -352 | 13,063 | 22 | 88% | 23 of 26 |
| 180 | 45 | 45.8 | 49.2 | 45.6 ± 0.5 | 10 | 6,240 | +230 | 14,684 | 23 | 94% | 23 of 26 |
| 200 | 50 | 49.8 | 51.5 | 47.5 ± 0.5 | 10 | 6,455 | +215 | 16,428 | 25 | 95% | 24 of 26 |
| 220 | 55 | 53.8 | 55.7 | 51.2 ± 0.5 | 11 | 6,859 | +404 | 18,353 | 26 | 96% | 25 of 26 |
| 240 | 60 | 57.8 | 59.9 | 56.5 ± 0.6 | 12 | 7,454 | +595 | 20,468 | 28 | 96% | 25 of 26 |

The model follows the truth down and back up within about 2.5 wpm, while the plain average of runs lags it by 5 to 7 wpm at the bottom (it averages twenty runs, and runs are scored on net speed with mistakes uncharged). Today's rule climbs from level 15 to 28 through all of it. Word list mastery barely moves, because 42 wpm is still above its 40 wpm target: the regression was in speed, not in which words the person can type.

### D. One bad run, and three

Steady at 60 wpm. Run 61 is a disaster: half speed and eight times the mistakes (a cat on the keyboard, a phone call mid-run). In the second pair of columns, runs 61, 62 and 63 are all like that. "Weight" is how much the run counted (1 is fully); "undamped" is the same history with damping switched off.

| Run | One bad run | Weight | XP | Change | Change, undamped | Three bad runs | Weight | XP | Change | Change, undamped | Level (one / three) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 59 | 59 wpm, 98% | 1.0 | 7,460 | -61 | -61 | 59 wpm | 1.0 | 7,460 | -61 | -61 | 12 / 12 |
| 60 | 64 wpm, 99% | 1.0 | 7,540 | +80 | +80 | 64 wpm | 1.0 | 7,540 | +80 | +80 | 12 / 12 |
| 61 | 34 wpm, 92% | 0.3 | 7,367 | -173 | -525 | 34 wpm | 0.3 | 7,367 | -173 | -525 | 12 / 12 |
| 62 | 70 wpm, 99% | 1.0 | 7,519 | +152 | +208 | 33 wpm | 0.3 | 7,123 | -244 | -806 | 12 / 12 |
| 63 | 62 wpm, 99% | 1.0 | 7,500 | -19 | +21 | 34 wpm | 0.3 | 6,812 | -311 | -825 | 12 / 11 |
| 64 | 59 wpm, 96% | 1.0 | 7,259 | -241 | -210 | 65 wpm | 1.0 | 6,911 | +99 | +375 | 12 / 11 |
| 65 | 57 wpm, 98% | 1.0 | 7,212 | -47 | -15 | 62 wpm | 1.0 | 6,813 | -98 | +111 | 12 / 11 |
| 66 | 63 wpm, 98% | 1.0 | 7,202 | -10 | +16 | 58 wpm | 1.0 | 6,771 | -42 | +113 | 12 / 11 |
| 67 | 61 wpm, 98% | 1.0 | 7,220 | +18 | +40 | 57 wpm | 1.0 | 6,795 | +24 | +140 | 12 / 11 |
| 68 | 62 wpm, 98% | 1.0 | 7,237 | +17 | +35 | 64 wpm | 1.0 | 6,937 | +142 | +239 | 12 / 11 |

One bad run costs 173 XP with damping (2.3% of the total) and 525 without; the next ordinary run wins most of it back. Three in a row cost 728 with damping and 2,156 without, and one level. Ordinary runs afterwards wander by about as much as they did before: the bad runs leave nothing behind but their small share of the window.

### E. Gaming it

Four typists with the same true skill (70 wpm on real text), 240 runs each. The honest one types the English 1k list. The second types only eight easy words (the, and, you, that, a, to, is, it) over and over. The third types only 10-second sprints, 13% faster than they can sustain. The fourth types 10-second sprints too, but with the pace counted from runs of any length (the rule switched off), to show what the rule prevents.

| Typist | Effective wpm | Reference covered | Level | XP | 1k mastery | Today's XP | Today's level | Their runs' average wpm |
|---|---|---|---|---|---|---|---|---|
| Honest, English 1k | 68.5 | 100% | 14 | 8,685 | 97% | 25,617 | 31 | 73.0 |
| Eight easy words | 62.2 | 42% | 13 | 6,896 | 1% | 26,179 | 32 | 74.7 |
| 10-second sprints | not measured | 96% | none yet | none yet | not measured | 7,525 | 17 | 82.9 |
| 10-second sprints, no length rule | 79.5 | 96% | 16 | 9,608 | 84% | 7,525 | 17 | 82.9 |

Typing only easy words shows a high speed on every run but earns a lower rating than honest practice: the keys and pairs it never types stay at the cautious guess, and its word list mastery stays near zero. Sprints teach the table which keys are hard but set no pace, so they earn no level until some runs of 30 seconds or more are typed; without that rule they would rate two levels above the typist's real one-minute speed. Today's XP pays the easy-word typist about as much as the honest one, and the sprinter far less, because it counts volume, not skill.

### F. Time away

Steady at 60 wpm for 30 days, then 60 days away, then back: rusty for the first dozen runs (30% slower at first, fading), then back to normal.

| Run | Day | Run wpm | Effective wpm | Level | XP | Change since run 120 | Today's XP | Today's level |
|---|---|---|---|---|---|---|---|---|
| 120 | 30 | 61 | 59.1 | 13 | 7,636 | 0 | 10,093 | 19 |
| 121 | 91 | 49 | 58.4 | 13 | 7,591 | -45 | 10,192 | 19 |
| 122 | 91 | 52 | 57.3 | 12 | 7,468 | -168 | 10,244 | 19 |
| 123 | 91 | 52 | 56.5 | 12 | 7,405 | -231 | 10,296 | 20 |
| 125 | 92 | 55 | 55.3 | 12 | 7,293 | -343 | 10,451 | 20 |
| 128 | 92 | 62 | 55.4 | 12 | 7,323 | -313 | 10,619 | 20 |
| 132 | 93 | 66 | 56.3 | 12 | 7,402 | -234 | 10,914 | 20 |
| 140 | 95 | 62 | 58.1 | 12 | 7,593 | -43 | 11,536 | 21 |
| 160 | 100 | 64 | 59.7 | 12 | 7,746 | +110 | 13,146 | 22 |
| 180 | 105 | 59 | 58.1 | 12 | 7,586 | -50 | 14,776 | 24 |

Nothing moves during the 60 days away: the table is not touched by the clock. The first runs back are slower and cost some XP; it comes back as the speed does. The page would add "Last measured 60 days ago" beside the level until the first run back.

### G. Two devices

| Copy | Effective wpm | XP | Stored size |
|---|---|---|---|
| Laptop alone (80 runs) | 59.1 | 7,564 | 13,519 characters |
| Desktop alone (40 runs) | 59.0 | 7,463 | 12,952 characters |
| Laptop, then desktop folded in | 59.1 | 7,569 | 13,884 characters |
| Desktop, then laptop folded in | 59.1 | 7,569 | 13,884 characters |
| Folded twice | 59.1 | 7,569 | 13,884 characters |

The two orders and the double fold give the same table, byte for byte: yes.

### What the prototype does not show

- **Real people.** The typist is made up: key times from where keys sit, a lognormal spread of 35% per keystroke, 5% from day to day. Real typing has fatigue, warm-up and words typed as chunks. Before phase 3 ships, the model should be run on a few real exports (the owner's own, with permission) and the parameters checked against them.
- **Capitals.** The site stores a capital as its own character; the prototype leaves capitals out of key mastery. They slot in as a fourth kind.
- **Measured word speeds.** Word list mastery here is predicted from pairs. Phase 4 adds what was actually typed.

---

## 6. Migration

**The new table starts empty.** It should not be seeded from `perKey` and `perBigram`: those are one table per profile, mixing every layout and device, and entries written before 1 November are still skewed (stats audit B1). About four one-minute runs fill a track enough for a level, and the page says so until then ("Level after a few more runs"). Option, if the owner wants a level on day one: seed each layout's pace from the median net speed of its last 20 counted runs, as a prior worth 300 presses, and let real presses replace it.

**Today's XP.** Kept in the profile, never deleted (question 6). Recommended: the stats page shows it once, below the new section, as "Practice points earned before" the date of the switch, with the total, and nothing adds to it again. `lifetime.xp` and `daily[day].xp` stop growing; the sync fold keeps summing them as it does, so nothing breaks on a device that has not updated.

**Levels change meaning, and most go down.** A person at level 31 today could be level 14 tomorrow. That needs a plain announcement the day it ships, in `src/_data/announcements.js`, and a changelog entry: "Your level now measures your typing speed, not how much you have typed. It goes up as you get faster and down if you slow down. The points you earned before are kept on your stats page."

**Achievements.** None reads XP or level today, so none is lost. When the planned level ladder arrives (`plans/achievements.md` phase 4), it reads the highest level ever reached on any track (`skill.peak`), so an achievement is never taken away, which the achievements gate already forbids.

**Public profile.** The summary keeps its six keys; `xp` and `level` change meaning. The Worker's clamps (XP to 1e9, level to 10,000) still hold. A profile that is already public is republished with the new numbers the next time its owner syncs, as today. The settings sentence and the privacy page ("your level and XP") stay true word for word; a sentence saying what a level means is added beside them, in the same commit as `check-share-copy` and `check-public-profile`. If question 10 is a yes, the summary gains a seventh key, `layout`, from the fixed list of layout ids, and the Worker validates it.

**Schema.** Schema 8 (`storage.js`) adds `skill: { tracks: {}, days: {}, peak: 0 }` to every profile, with a merge rule in `sync/merge.js` and a cap in `limits.js`, as the stats audit's closing note requires for any new field.

---

## 7. The plan

| Phase | What | Effort | Visible? |
|---|---|---|---|
| 0 | The owner answers section 9. | | |
| 1 | **The engine.** `engine/skill.js`, a port of `model.mjs` with the answers built in. Fed in the recorder from the run's keystroke log and target (the walk in `engine/metrics.js` already turns them into presses), inside the same save, so a run that is not saved feeds nothing. Input kind recorded on the run. Schema 8, the merge rule, a pair cap in `limits.js`. Gate `check-skill` (a port of `check.mjs`), plus new sections in `check-sync-merge` and `check-storage-migrations`. | 3 to 4 days | No: computed and kept, shown nowhere |
| 2 | **The stats page.** The "Level and XP" section with the breakdown, the sentences, solid keys, word list mastery for the lists the person uses, and charts by day. A closing reading per track per day in `skill.days`, capped at 400 days, last writer per day on sync. | 3 to 4 days | Yes, beside today's XP, marked new |
| 3 | **The switch.** Levels and XP from the model on the results card, in the menu and on the public profile and its link preview; today's XP frozen as practice points; announcement, changelog, privacy and settings sentences; `check-xp` rewritten for the new rule. | 2 to 3 days | Yes |
| 4 | **Measured word mastery.** Per-word times from the keystroke log, kept per list for lists of up to 1,000 words (about 2,000 characters a list), so "mastered" means typed well, not only predicted. | 2 to 3 days | Yes |
| 5 | **Achievements.** The level ladder on the highest level reached, per the achievements plan. | 1 day | Yes |

About three weeks of work in all, each phase on its own `task/` branch with its gates. Phases 1 and 2 can ship before the owner commits to phase 3, which lets the new numbers be watched beside the old ones on real profiles for a few weeks first. I recommend that.

---

## 8. The gates it needs

- **`check-skill`** (new, node only): everything `scripts/xp-model/check.mjs` holds today, against the shipped module: which runs feed it; accuracy against a known truth at several speeds; down as well as up; damping bounds; no clock; gaming; sync laws; levels and the hold; provisional period; size; sentences free of dashes and with numbers.
- **`check-sync-merge`**: the skill tracks and days fold idempotently, commutatively and convergently, and a phone's track never mixes with a keyboard's.
- **`check-storage-migrations`**: schema 8 adds the empty `skill` object and touches nothing else; `lifetime.xp` survives.
- **`check-xp`**: rewritten for the new rule; the old per-run rule kept only as the frozen practice total.
- **`check-public-profile`**: the summary's keys (six, or seven with `layout`), the new sentence in place of "244 of 345 XP to level 7", the link-preview text.
- **`check-results-card`**: the XP line for a gain, a loss, a steady run, a new level, a flagged run and a new track.
- **`check-stats-numbers`**: every count in the new section matches the profile it was computed from.
- **`check-share-copy`**: the privacy and settings sentences, changed in the same commit as the pages.
- **`check-achievements`**: a level ladder never removes an achievement when a level falls.
- **`check-screen-reader`** and **`check-voice`**: the new section reads in order, its charts have text equivalents, and its copy passes the voice rules.
- **`upgrade`**: a browser with today's XP opens the new build and keeps working, with the practice points shown.

---

## 9. Questions for the owner

1. **How should the results card show a change in XP?**
   (a) Always, plainly: "up 38", "down 103".
   (b) As (a) when the change is larger than a run's normal wobble (about 1.5% of XP, worked out from the person's own recent runs), and "about the same" otherwise.
   (c) Gains on the card, losses only on the stats page.
   **Recommendation: (b).** It is honest about losses, which you asked for, without turning ordinary noise into bad news after every second run.

2. **Should XP fall while someone is away?**
   (a) No: nothing changes until they type again, and the page notes how long ago the level was measured.
   (b) A slow decay after 30 days away.
   **Recommendation: (a).** A break is not a loss of skill until a run shows one, and the first runs back already charge for rust (table F). A decay would punish illness and holidays.

3. **Should effort still earn anything?**
   (a) No: XP is skill only. Effort stays visible as time typed, the streak and achievements.
   (b) Keep today's points running as a separate "practice points" total beside XP.
   (c) A small, capped effort share inside XP.
   **Recommendation: (a).** One number with one meaning. (b) keeps two numbers to explain and keeps today's farming problem; (c) would let a long practice day hide a real slide.

4. **One level, or one per layout?**
   (a) One per track (layout and input kind); the menu and public profile show the track used most in the last 30 days.
   (b) One per track; show the best one.
   (c) One global level.
   **Recommendation: (a).** A global level is unfair to anyone learning a second layout, and "best" would hide the layout someone actually uses.

5. **What should a level mean?**
   (a) A 5 wpm band of effective speed: level 13 is 60 to 65 wpm.
   (b) A step of XP (for example every 500), so mastery and consistency move levels too.
   **Recommendation: (a).** A level that means a speed can be said in one sentence and compared between people. XP carries the rest.

6. **What happens to the XP people have now?**
   (a) Kept and shown once on the stats page as "Practice points earned before" the change date; nothing adds to it again.
   (b) Converted into the new XP somehow.
   (c) Removed.
   **Recommendation: (a).** Nothing anyone earned disappears, and nothing pretends the old number measured skill. (b) has no honest conversion; (c) breaks trust for no gain.

7. **The mastery target speed.**
   (a) Fixed at 40 wpm for everyone.
   (b) A goal each person sets in Settings.
   (c) The next level's floor.
   **Recommendation: (a)**, stated on the page ("at 40 wpm"), with (b) as a later setting if people ask. A fixed target means a percentage means the same thing everywhere; (c) would make mastery fall every time someone levels up.

8. **The shortest run that sets the pace.**
   (a) 30 seconds.
   (b) 15 seconds, to count the site's shortest test.
   **Recommendation: (a).** Table E shows what sprints do to a speed. Shorter runs still count for which keys are hard. The cost: someone who only ever types 15-second tests or short lessons gets no level until they type a longer run, and the page has to say so.

9. **Do assisted runs feed it?**
   (a) No: the same line the public bests draw.
   (b) Their timing only, not their misses.
   **Recommendation: (b) for "ignore capitalization" and "skip punctuation", which change what is typed but not whether a key was right; (a) for "forgive errors", "space skips words" and lazy mode, whose misses do not mean misses.** A person who needs an assist for access should still have a level.

10. **Should a public profile say which layout its level is on?**
    (a) Yes: "Level 13 on QWERTY". A seventh summary key from the fixed list of layout ids; the Worker validates it.
    (b) No: numbers only, as now.
    **Recommendation: (a).** A level means little without its layout, and a layout id is no more personal than the test lengths the summary already carries. It is published only when the person has turned a public profile on, as now.

11. **Show a phone's track separately?**
    (a) Yes, labeled "on a touch screen", never mixed with a keyboard's.
    (b) Leave phones out of levels.
    **Recommendation: (a).** Many people practice on phones; they should see their progress there too.

12. **How soon should the old XP stop?**
    (a) Phases 1 and 2 first, with the new numbers shown beside the old for a few weeks, then the switch.
    (b) All at once.
    **Recommendation: (a).** It lets the parameters be checked on real profiles before anyone's level changes, and it gives a date for the announcement.

---

## Appendix A. The math

Notation: for a press of key `k` after key `j`, `t` is its time in ms (only times between 0 and 2,000 ms count) and `m` is 1 if it was missed.

**Sliding windows.** Every entry keeps sums over a window of `C` presses. Adding a press of weight `w` to an entry holding `n` presses: if `n + w > C`, every sum is first multiplied by `(C - w) / n`; then `n += w` and each sum gains `w` times its new value. Rates (a sum over `n`) stay true; the newest press counts most. `C` is 3,000 for the pace, 200 for keys, 100 for pairs.

**One run.** For the presses of one run, with each key's measured ratio `r_k` from before the run (1 for a key not yet seen):

- the run's pace `π_run = Σ t / Σ r_k`: its time per key with each key's slowness taken out;
- the pace window gains each press as `t / r_k`, with its miss, if the run lasted 30 seconds or more;
- key `k`'s window gains `t` against an expected `π_run`, and `m` against an expected `ε` (the pace's miss rate);
- pair `jk`'s window gains `t` against an expected `π_run × ρ̂_k`, and `m` against an expected `ε̂_k`.

**Estimates.** With `N0 = 4` and `N0e = 40`:

- pace `π = Σ (t / r) / n`, miss rate `ε = (Σ m + 0.5) / (n + 10)`;
- key time ratio `ρ̂_k = (n ρ_k + N0 × 1.5) / (n + N0)`, where `ρ_k = Σ t / Σ expected`; key time `τ̂_k = π ρ̂_k`;
- key miss rate `ε̂_k = ε × (Σ m + a × 2) / (Σ expected misses + a)`, with `a = N0e × ε`;
- pair time `τ̂_jk = τ̂_k × (n ρ_jk + N0 × 1.1) / (n + N0)`; pair miss rate likewise, prior 1.5.

**Effective speed.** With `p_jk` the reference share of each pair (spaces included), `T = Σ p τ̂`, `E = Σ p ε̂`:

```
effective wpm = 12000 / (T × (1 + 4E))
```

12,000 is 60,000 ms a minute over 5 characters a word. Its uncertainty, timing part only: `wpm × sqrt(Σ p² (0.45 τ̂)² / (n + N0) / T² + 0.45² / n_pace)`.

**Damping.** Predicted effective time per key for the run's own presses from the table, `P`; actual, `A`. `z = ln(A / P) / 0.12`; the run's weight is 1 if `|z| ≤ 2`, else `2 / |z|`. Only once the pace has 500 presses.

**Key mastery.** With target `τ* = 12000 / 40 = 300 ms`: each key scores `n / (n + N0) × min(1, τ* / τ̂_k) × max(0, 1 - ε̂_k / 0.2)`; letters (the language's), digits and punctuation are averaged by kind and weighted 0.7, 0.15 and 0.15.

**Word list mastery.** For each word, `τ̄` is the mean of its pairs' times (the space before it included), `ε̄` the mean miss rate and `n_min` the fewest presses behind any of its pairs. Score: `n_min / (n_min + N0) × min(1, τ* / τ̄) × max(0, 1 - ε̄ / 0.2)`, averaged over the list. Share mastered: `τ̄ ≤ τ*`, `1 - ε̄ ≥ 0.95`, `n_min ≥ 5`, and not missed in the last 14 days.

**Consistency.** A running average of counted runs' consistency (the site's own measure, `engine/metrics.js`), the newest weighted `max(0.1, 1 / (runs + 1))` times the run's weight.

**XP and level.**

```
XP    = round(100 × wpm + 1000 × key mastery + 1000 × list mastery + 5 × consistency)
level = 1 + floor(wpm / 5), but the shown level L is kept while wpm ≥ 5 (L - 1) - 2
```

No level until the pace holds 800 presses.

**Sync.** For the pace, each key and each pair: the entry with more presses (to two decimals), then the later newest press, then the smaller as JSON. The run summary likewise. Idempotent, commutative and associative because each part is a choice between two whole entries by a total order.

## Appendix B. The parameters

All in `PARAMS` at the top of `scripts/xp-model/model.mjs`, each with its reason. The ones the owner may want to weigh in on:

| Parameter | Value | What it trades |
|---|---|---|
| Pace window | 3,000 presses | Shorter follows change faster and wobbles more (2,000 presses: about 1.3 wpm of wobble; 8,000: 0.8 wpm and a slower follow). |
| Mistake cost | 4 keystrokes | Higher rewards accuracy more against speed. |
| Level width and hold | 5 wpm, 2 wpm | Narrower levels feel faster and flicker more. |
| Damping | 2 spreads of 12% | Lower damps more ordinary runs too. |
| Shortest run for the pace | 30 seconds | Question 8. |
| Mastery target | 40 wpm, 95% per word | Question 7. |
| XP weights | 100 per wpm; 1,000; 1,000; 5 per point of consistency | More weight on mastery rewards breadth over speed. |

## Appendix C. The files

- `scripts/xp-model/model.mjs`: the model.
- `scripts/xp-model/sim.mjs`: the synthetic typist and the replay of today's XP.
- `scripts/xp-model/simulate.mjs`: the tables in section 5.
- `scripts/xp-model/check.mjs`: 48 checks; `npm run xp-model`.
