# Slips: a mistake spoils only its own word

The owner's decision (December 22, 2026): a slip spoils "Only its own word". Space moves on to the next word and typing lines up again. Today's rule stays as a Strict option. This plan settles the rule, the figures, the old runs, and the releases.

**The owner's answer (December 22, 2026): "yes build the slips plan",** as described: an extra letter shows in the line, after its word; ranked runs change on January 1, 2027, at 00:00 UTC, and every old entry stands; Strict matching is not for ranked runs; Space skips words becomes the rule and its setting retires; lessons and letter practice line up too; today's rule stays for practice as Strict matching.

**Built:** S1 (`task/slips-s1`), S2 (`task/slips-s2`), S3 (`task/slips-s3`), S5 (`task/slips-s5`), S6 (`task/slips-s6`).

What is said here was tried. A throwaway prototype of the rule was put into the real engine, the replay's walk, the renderer, and the replay page, and typed in Chromium at 390 and 1440 px in both themes. It is not in the repository. Where something was only read in the code, or is a judgment, the text says so.

## The fault

`src/assets/js/engine/typing-engine.js` `onChar` compares each key with the character at the cursor, and the cursor moves one place for each key. Add or miss one letter, go on typing correctly, and every later key is compared with the wrong place.

The 25 words of `words-25`, seed 1, one key every 150 ms:

| Typed | Speed today | Accuracy today | Speed, new | Accuracy, new |
|---|---|---|---|---|
| Every key right | 80.57 | 100% | 80.57 | 100% |
| One extra letter in the first word | 2.84 | 4.9% | 76.62 | 99.3% |
| One letter missed in the first word | 0.00 | 4.3% | 77.71 | 99.3% |
| The first Space missed | 2.86 | 5.0% | 80.57 | 99.3% |

The gates never saw it. The typist in `check-verify`, `check-metrics` and `check-engine-math` always types the character at the cursor, so it lines itself up after every slip, as no person does.

## 1. The rule

A word is what stands between two spaces of the text. Inside a word, each key is compared with its place, as today. At a Space, typing lines up.

| What happens | What the site does | What it counts |
|---|---|---|
| **Extra letter**, typed where a Space belongs | The letter is shown after the word, in the mistake color, and the cursor waits at the Space. | One wrong key for each. The word earns nothing unless they are taken back. |
| **Extra letter inside a word** | The rest of the word is one place off, and its last letter becomes an extra. | Each key out of place is wrong. The next word is untouched. |
| **Missed letter** | The same, one place the other way; Space then comes early. | Each key out of place, and the early Space, is wrong. |
| **Space pressed early** | The cursor goes to the next word. The letters left are marked as missed. | One wrong key. The word earns nothing. |
| **Space missed, or another key struck for it** | The next word's letters show as extras. When they spell the next word, its Space lines up both words: the letters move into place and only the gap is marked. | One wrong key. Both words keep their letters; the Space earns nothing. |
| **Stray Space inside a word, or Space struck for a letter** | The cursor goes on, as for an early Space. When what follows spells the rest of the word left, the next Space ends that word and the cursor comes back. | One wrong key. That word earns nothing. |
| **Space pressed twice** | The second one is held before the next word. | One wrong key. It belongs to no word and spoils none. |
| **Whole word skipped or repeated** | Not lined up. The typist sees red and goes back, as today. | As typed. |

**Why the two look-backs are needed.** With Space alone, a missed Space puts the typist one word ahead of the text, and every later word is wrong: the same fault, a word at a time. The look-back happens only when Space is pressed, and reads only what was typed since the last one. It allows one slip in a stretch of three letters or more. Without that allowance, 35 of 4,000 sloppy runs (2 slips in 100 keys) still went wrong for four words or more; with it, 10 did.

**How many extras.** A word holds 8 extras, or enough for the next word and one more, or for the rest of a word left early, whichever is most. A key past that is logged and counted wrong, and is not held or shown.

**The last word.** It has no Space after it. The text ends on its last letter, as today. A Space pressed early in it ends the run, so a missed letter leaves nobody stuck. When its letters were typed after a missed Space, the run ends as the last one falls.

**Backspace** undoes one key, always: an extra, a letter, or the Space that moved the cursor, which goes back to where it was pressed, with the word as it was left. Ctrl+Backspace clears the word the cursor is in, extras included, or the word before when the cursor stands at a word's start. Going back into an earlier word works as today, and Backspace's own settings still govern it.

**How an extra is shown.** In the line, after the word (`renderer.js` `insertExtra`, which exists and is not used). The letters after it move one place right, and at the end of a line the whole word can move to the next: on a 390 px phone, five extras on one word moved 17 letters to another line. Hide extra letters, and Show a wrong key set to Off, draw nothing in the line; the gap carries the tint. The other way is to stack extras under the gap, where nothing moves, but two or more run under the next word and read as if typed there. This is question 1.

### Texts, scripts, and surfaces

- **Punctuation** is part of its word: "dog," is four places. A hyphen or a dash inside a word does not end it. The second hyphen of "--" is set aside, as now.
- **Texts without spaces between words** have no Space to line up at, so they keep today's matching from one space to the next. No word list on the site is written that way; a person's own text may be.
- **Code lists, lists with names of two words, and Enter as a break** need nothing: a Space inside a name is a Space of the text.
- **Right to left** was tried with the Arabic list: extras stand on the word's left and the cursor after them.
- **Composed accents** reach the engine as one character and count as one. The look-back compares with the settings in force (`_same`), so a plain letter that types an accented one still does.
- **Tape, the three-line window, the quote page, and smooth motion** were tried: the cursor stood on its place in each. The page was opened with reduced motion, so the glide itself still needs a look.
- **A phone's keyboard** was tried by sending input events. One fault: a phone can turn two Spaces into a period and a Space, which reads as a wrong key and an early Space, and skips a word. `input-capture.js` must read that pair, right after a typed Space, as one Space. It needs a hand test on a real phone.
- **Dictation** and riddles' answers skip punctuation; the marks are cleared first and the key is judged after, as now.

### With the settings there are now

| Setting | Under the new rule |
|---|---|
| Space skips words (assist) | It is the rule now. The switch leaves Settings and its address lands on Strict matching. It no longer makes a test Assisted. Question 4. |
| Forgive errors, Ignore capitalization, Skip punctuation, Accents optional | As now, and before the new rule: a forgiven letter is never an extra. |
| Space inside a word is a mistake | As now: Space takes the letter's place and the cursor stays in the word. |
| Ignore a space before a word | As now: the second Space does nothing. |
| Stop on error, Each letter; Delete on error | No change. No wrong key is ever passed. |
| Stop on error, Each word | Space is refused while the word is wrong, extras included. |
| End on the last letter (off), Lock words typed right, Backspace | As now. A word with an extra is not a word typed right. |
| Expert and Master | Expert fails a word left with an extra, a missed letter, or a missed Space. Master fails on the first wrong key. |

### Which runs keep one-place matching

- **Live races, duels, brackets, relays, and today's duel** (`lb/boards.js` `RACE_ENGINE`). They stop at the first mistake, so nothing can drift. See section 4.
- **Number pad, mental math, Morse code, and the modes that hide an answer.** The place is the answer.
- **Games**, which have engines of their own.
- **Strict matching**, for whoever turns it on.

Lessons and letter practice should line up. I looked for a reason to leave them out and found the opposite: inside a group of keys nothing changes, and after a slip today every later key of the lesson is counted against the wrong letter, which is the count that decides which letters the lesson drills. Question 5.

## 2. The figures

The definitions stay. **Speed** is whole right words and their spaces. **Raw** is every key. **Accuracy** is right keys over keys pressed. **Consistency** is the spread of the words closed by a right Space. **Mistakes** are wrong keys. Two things are added: a word with an extra is not a right word, and when a look-back lines up two words, the letters that turned out right are counted right, so accuracy can rise at that Space.

"the quick fox can jump over a lazy dog now", one key every 150 ms:

| Slip | Speed today | New | Accuracy today | New | Mistakes today | New | Consistency today | New |
|---|---|---|---|---|---|---|---|---|
| none | 82.0 | 82.0 | 100% | 100% | 0 | 0 | 89.3 | 89.3 |
| extra: thee | 5.9 | 72.4 | 7.1% | 97.7% | 39 | 1 | none | 100.0 |
| extra: quuick | 7.8 | 68.6 | 14.3% | 90.7% | 36 | 4 | none | 87.6 |
| missed: quik | 8.0 | 72.0 | 17.1% | 95.1% | 34 | 2 | none | 88.7 |
| wrong: quivk | 70.2 | 70.2 | 97.6% | 97.6% | 1 | 1 | 89.3 | 89.3 |
| swapped: qucik | 70.2 | 70.2 | 95.2% | 95.2% | 2 | 2 | 89.3 | 89.3 |
| missed Space: thequick | 6.0 | 82.0 | 7.3% | 97.6% | 38 | 1 | none | 100.0 |
| stray Space: qui ck | 7.8 | 68.6 | 16.7% | 97.7% | 35 | 1 | none | 88.7 |
| Space twice | 7.8 | 80.0 | 9.5% | 97.7% | 38 | 1 | none | 87.6 |
| extra, then fixed | 78.1 | 78.1 | 97.7% | 97.7% | 1 | 1 | 93.2 | 93.2 |
| early Space, then fixed | 78.1 | 78.1 | 97.7% | 97.7% | 1 | 1 | 85.4 | 85.4 |

Raw is the same under both, within a tenth. A missed Space costs accuracy and almost no speed: one character and one key fewer. Nobody gains by it, since each key still earns at most what it earned.

**Honest runs.** The gates' ranked texts, typed by a simulated person who types on after a slip and sometimes goes back a few keys later. Speeds from 35 to 110 wpm, uneven gaps, 300 runs a row. The slip mix is my estimate, not measured from visitors: 48% wrong letter, 20% extra, 18% missed, 10% swapped, 4% stray Space, and slips at the Space itself. Read these for direction, not for what the boards will show.

| Text | Slips in 100 keys | Fixed | Middle speed | Slowest tenth | Moved by over 1 wpm | At 95% accuracy or more |
|---|---|---|---|---|---|---|
| 25 words | 0 | | 73.2 to 73.2 | 42.2 to 42.2 | 0% | 100% to 100% |
| 25 words | 1 | 90% | 68.4 to 69.2 | 38.3 to 39.4 | 7% | 92% to 98% |
| 25 words | 2 | 60% | 48.7 to 64.1 | 10.8 to 37.7 | 41% | 55% to 87% |
| 60 seconds | 0 | | 68.8 to 68.8 | 41.8 to 41.8 | 0% | 100% to 100% |
| 60 seconds | 1 | 90% | 62.4 to 68.6 | 33.8 to 38.4 | 15% | 85% to 99% |
| 60 seconds | 2 | 60% | 40.6 to 67.2 | 8.4 to 39.2 | 68% | 31% to 89% |

- **A run without a slip does not change at all.** 1,200 clean runs: none moved, in speed, raw, accuracy, or consistency.
- **The engine and the replay's walk agreed** on 12,000 replays, 6,000 runs under each rule, sent through the link's own encoding.
- **Four wrong words in a row**, the mark of the fault: 1,473 of 4,800 runs with slips today, 15 under the new rule.
- **69 of those 4,800 scored lower in speed** under the new rule, by 1 to 3 wpm at the middle; the largest fall was 73. They are runs where two slips happened to cancel, or where an extra stood after a word that was otherwise right. So "never lower" would not be true, and the site must not say it.

## 3. What changes together

One new pure module, `src/assets/js/engine/word-line.js`, holds the rule: a state that takes a key or a Backspace and answers what happened. The engine and the walk both call it, so there is one opinion. The prototype was built that way.

| What | File | Gate |
|---|---|---|
| The engine | `engine/typing-engine.js`: `onChar`, `onBackspace`, `_spaceBlocked`, `_wordClean`, `_reopenWords`, `appendStream`, `restartParagraph`, `skip` | `engine-math`, `input-extras`, `settings-effects`, `rules-scope`, `test-config`, `long-text` |
| The walk and its figures | `engine/metrics.js`: `analyseRun`, `wordCredit`, `charClasses`, `describeWord`, `mistakeCosts` | `metrics` |
| Drawing | `engine/renderer.js`, `typing-surface.css` | `caret-follow`, `cursor-options`, `caret-proportional`, `text-rtl`, `typing-perf` |
| The log | `share/codec.js` | `share-page`, `short-links` |
| The replay, the video, the ghost, the crowd | `share/replay.js`, `share/ghost.js`, `share/run-video.js`, `engine/crowd.js`, `lb/boards.js` `furthestCursor` | `share-replay`, `ghost-crowd`, `daily-result` |
| The judge | `engine/verify.js` (`verifyRun`, `timingFlags`, `engineWordWpm`), `workers/api/src/lb/routes.ts`, `lb/fairness.ts`, `lb/ticket.ts`, `social/replay.ts` | `verify`, `leaderboards` |
| Word by word, kinds of error, cost of mistakes | `stats/run-detail.js`, `engine/error-kinds.js`, `engine/slow-words.js` | `stats-additions`, `confusions`, `stats-reports` |
| Missed words, the adaptive model, the coach | `engine/session-recorder.js`, `engine/adaptive.js`, `workers/api/src/coach/ask.ts` | `missed-words`, `adaptive-drills`, `coach` |
| Time typed, and counts of keys | `engine/active-time.js`, `session-recorder.js` (backspaces) | `service`, `time-skill-boards` |
| Races and duels | no change; a gate that says so | `live`, `open-duels`, `brackets`, `daily-duel` |
| Ranked, daily, weekly, hour, rating, leagues, most improved | figures arrive from the judge; no code but the ticket | `leaderboards`, `typing-hour`, `rating`, `leagues`, `most-improved` |
| Dictation, books, your texts | places in the text are still the text's own, so paragraph marks and resume spots hold | `dictation`, `long-text`, `text-ways`, `book-reader` |
| Settings and the guide | `settings/typing-test.njk`, `settings-copy.js`, `settings-meta.js`, `test-rules.js`, `guide/assists.md`, the page on mistakes | `settings-effects`, `anchors`, `voice`, `calm`, `rules-scope` |

Things found on the way that the builder must know:

1. **The adaptive model is fed a key at a time.** Under the look-backs, a key can be blamed for a letter it was never aimed at. Feed it a word at a time, when the Space falls. Extras blame the Space, once.
2. **`error-kinds.js` guesses at drift** ("a shift in progress"). With lines that hold, a slip's kind is known, and the guess stays only for runs of the old rule.
3. **Measuring after an extra is slow on a long text.** The key took 3 ms on 300 characters, 10 ms on 3,000, and 32 ms on 12,000, against 0.1 to 0.4 ms for a right key. Measure only to the end of the lines on the screen. `typing-perf` must type extras.
4. **"Back on track" and "From the pit"** ask for a run at 60% accuracy or less. Today one slip can bring that about; later it will be rare. Nothing earned is lost. Raise the mark to 80% in the release that turns the rule on. The accuracy achievements become fairer and need no change.
5. **A run with a slip earns more XP and coins**, since both follow the run's figures. That is the mend working.
6. **The gates' random numbers repeat.** The generator in `check-verify` multiplies past what a JavaScript number holds, and starts over after about 15,000 draws. Eleven gates hold the same line. Use `util/rng.js`, which the site already has, and add the typist who types on after a slip.
7. **A stored run's settings are cut at 127** (`session-recorder.js`), but End on the last letter is 128 since November 9. Read in the code: a run with that switch off is stored as if all seven others were on. Mend it in S1.

## 4. Old runs

**The mark.** A log typed under the new rule begins with an entry of its own, `[MARK_RULE, 0]` (byte 0x06), as a skip has had its own since long texts could be skipped. `encodeLog` writes such a log as version 3. A log without the mark is read by today's rule, for good. The mark travels with the keys wherever they go: the browser's store, the account's copy of a best, a shared link, a board's proof. No caller has to remember to pass it.

- A page or a service from before the mark refuses version 3 and says there is no replay, rather than play it wrong. The account's copy of a best is plain JSON, not the codec's bytes, so it is written as `v: 2` and an older page must be taught in S1 to leave it alone.
- Everything that counts entries must step over the mark: the gaps the judge reads, the least number of keys, active time.
- **The fingerprint must leave it out** (`lb/fairness.ts`). Otherwise an old log sent again with a mark in front is a new log, and the same typing counts twice.
- A stored run keeps one more field, the rule it was typed under, so Stats can tell the two apart. `sync/merge.js` carries it.

**The boards: old entries stand.** Nothing is typed again, scored again, or removed. A run without a slip is the same under both rules, and board runs must already reach 95% accuracy, so nearly all of them hold no drift. Where the two rules differ, the older entry is almost always the lower one, so nobody holds a place they would lose. Each proof replays by its own rule and matches its own figures. A board that holds both says nothing about it; the guide says when the rule changed.

**When ranked runs change.** At 00:00 UTC on January 1, 2027. The day, the month, the season, and the year all turn over then, so each of those boards, and the season's rating, holds one rule. Only that week's boards and all time hold both. If S5 is not ready, the next good moments are the first of a month; April 1 is the next season. Question 2.

**Who decides.** The ticket. From that moment the service puts the rule in the ticket it signs and in its answer, and the page types by it.

- A page open since before the release knows no rule, sends an unmarked log, and is judged by today's rule, as it was typed. It is accepted for 30 days; after that the page is told to reload.
- A marked log on a ticket that names no rule is refused.
- The claimed figures are compared with the replay under the log's own rule, so no honest run is refused.

**Personal bests stand.** They are not worked out again: the browser keeps the keys of its newest 50 runs and of bests, not of every run, and the person was typing to the marks they saw. A best without a slip was measured the same way. Bests of a quote, a book, and a lesson are treated the same.

**Two people in one race.** Races and duels do not change, so the question does not arise, even with a page open since before the release. They stop at a mistake; the only keys that get through are right ones, one wrong one, and Backspace. I typed 1,000 whole races with 4,655 slips and read each log by both rules: speed, raw, accuracy, time, and place were the same in every one. The rule stays off in `RACE_ENGINE`, `checkedRun` refuses a marked log, and `live` pins the test. The other racer's cursor is sent as a place in the text and is not touched. A ghost or a crowd's cursor follows its own log's mark; no result depends on it.

## 5. Strict

- **Where:** Settings, Typing test, Mistakes, Advanced, above Space inside a word is a mistake. A switch, off at first.
- **Name:** "Strict matching". "Strict" alone is taken: it is the rule level whose note reads "A capital counts only with the Shift on the other hand."
- **The guide's words:** "Compares each key with the text one place at a time and does not line up again at a space. One extra or missed letter makes the keys after it wrong until you go back and fix it. Every test worked this way before December 2026." The date is set when it ships.
- **The level:** none of its own. Strict matching can only make a score lower, as Stop on error and Space inside a word is a mistake can, and those share the Standard bests. So today's bests carry on without a break.
- **Ranked runs:** no. A board is one measure for everyone, and the settings that change what a key means are already set the same for every ranked run. Question 3.

## 6. Releases

Numbers are given when each one ships. All come after release 612c, which mends how key gaps are rounded in `_klog`; the mark's entry takes no time and does not touch it. When this was written that work was not yet on GitHub, so S1 begins by reading it.

| | Release | Size | Gates | A visitor sees |
|---|---|---|---|---|
| S1 | **Read both.** `word-line.js`, the mark, version 3, the walk, the judge, the replay, the fingerprint, the settings mask, the typist in the gates. The engine still types by today's rule. | large | `metrics`, `verify`, `engine-math`, `share-page`, `share-replay`, `short-links`, `leaderboards`, `ghost-crowd`, `live`, `open-duels`, `sync-merge` | nothing |
| S2 | **The details read both.** Word by word, kinds of error, cost of mistakes, missed words, slow words, the model fed by the word, the coach. | medium | `stats-additions`, `confusions`, `missed-words`, `adaptive-drills`, `coach`, `stats-reports` | nothing |
| S3 | **Practice lines up.** The rule on for tests and practice, extras in the line, Strict matching, Space skips words retired, the two recovery achievements, the guide. | large | `settings-effects`, `settings-extras`, `rules-scope`, `test-config`, `input-extras`, `long-text`, `dictation`, `text-rtl`, `caret-follow`, `typing-perf`, `combinations`, `achievements`, `anchors`, `voice`, `calm`, `changelog`, then `upgrade` | the change |
| S4 | **A phone's two Spaces**, and whatever a week of use shows. S3 does not wait for it unless the hand test finds the fault on a real phone. | small | `first-key`, `practice-followups` | a mend |
| S5 | **Ranked runs line up**, by the ticket, from the date. | medium | `leaderboards`, `verify`, `typing-hour`, `rating`, `leagues`, `most-improved`, `daily-result` | the change |
| S6 | **Close the door**, 30 days after S5: an unmarked log on a ticket that names the rule is refused with a line that says to reload. | small | `leaderboards` | nothing, for nearly everyone |

S1 must be live on the site and in the account service before S3, since a run typed by the new rule can be shared at once. S5 can be merged early: the date turns it on.

**The way back.** One constant, `LINES_UP`, in `word-line.js`. Off, new runs are typed by today's rule and carry no mark, and the service's tickets name no rule. Runs typed meanwhile keep their mark and still read right, because S1 stays. No data is changed at any step, so there is nothing to undo. S1 and S2 can each be reverted only while no marked run exists.

**What's new.** With S3:

> - Better: A slip spoils only its own word. Press Space and your typing lines up again at the next word.
> - New: An extra letter shows after its word, and Backspace takes it back.
> - New: Strict matching, in Settings, keeps the old way: one place at a time.
> - Better: A run typed without a slip scores exactly as it did before, and your personal bests stand.

With S5, inside the accounts mark:

> - Better: Ranked runs line up at each space too, from January 1, 2027. Every run already on a board stands.
> - Better: Live races and duels are judged as before: they stop at a mistake until you fix it.

## 7. Questions for the owner

All five were answered as recommended (December 22, 2026).

1. **Should an extra letter show in the line, or under the gap?** Recommended: in the line. It reads at once and the cursor follows it; the cost is that the words after it shift by a letter.
2. **When should ranked runs change, and do old entries stand?** Recommended: January 1, 2027 at 00:00 UTC, with every entry standing.
3. **May ranked runs use Strict matching?** Recommended: no.
4. **Should Space skips words leave Settings?** Recommended: yes. It becomes the rule for everyone, and a test no longer counts as Assisted for it.
5. **Should lessons and letter practice line up too?** Recommended: yes.
