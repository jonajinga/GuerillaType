# XP and levels on every list, solid keys and mastered words, and Stats that always loads

Written on 8 November 2026, on branch `task/xp-all-lists`, from the owner's words the same day:

> I'm thinking xp and levels should apply to all word lists, can we make this happen?
>
> Be sure to simulate profiles running through each xp level to ensure that system is working as I just did a whole bunch and my xp section doesn't seem to be accurate regarding which keys are solid and which words are mastered.
>
> Sometimes stats doesn't load at all and I have to refresh.

The model itself is in `notes/xp-model.md` (the owner's decisions of 7 November are its section at the top). This note says what was found, what changed and why, and what is left for the owner. The simulator that holds all of it is `scripts/check-xp-levels.mjs` (`npm run xp-levels`); Stats loading is held by `scripts/check-stats-load.mjs` (`npm run stats-load`).

## 1. Which runs fed XP, and why other lists seemed not to

Reading the code: every run the practice page records fed the track of its layout and kind of input, whatever list it came from (`session-recorder.js`, `skillStep`). Books, quotes, lessons, code and every language fed too. What made other lists look as if they did not count, or count wrongly, was five things:

1. **A run typed through an input method fed nothing.** `skipReason` returned `ime` for any run in which the browser reported a composition. On a Mac, and on Linux with most input setups, an accent typed with a dead key (Option+E, then E, for é) is a composition. So a French, Spanish, Portuguese, German or Vietnamese run with one accented letter in it said "Runs typed through an input method count toward your stats but not your level." That rule was mine, not one of the owner's decisions.
2. **The level was read in the language typed last.** A track kept `lang`, set by every run's list. One Spanish run and the QWERTY level was read against Spanish; the next English run read it against English again. The card then showed a gain or a loss that was only the change of reference, and Stats said "on everyday Spanish" after one run.
3. **A run in another alphabet shared the Latin track.** A Russian run on the QWERTY setting fed the same pace as English. The pace window cannot tell "slower because it is Russian" from "slower today", so in the simulator 40 Russian runs at 47 wpm pulled an English 59 wpm reading down to 46.
4. **A key the table had never seen set the pace as if it were average.** A brace in a code list, a capital in the acronyms list, a letter with an accent: `rawRatio` of an unseen key is 1, so a run full of new keys read as a slow day and lowered the pace for everything.
5. **A track kept at most 400 pairs of keys,** the most-pressed. English 1k alone has 355 distinct pairs, English 5k 459, Vietnamese 1k 825, and English with Spanish, French and German about 970. The pairs that fell off were those of the rarer words, which then read at the cautious guess, so they could never be mastered, and the reading itself fell.

A sixth, smaller, in the same path: a book, a quote or a lesson set the track's language from the word list shown in the bar, which is not the language of the book.

## 2. What changed, and the rule for tracks

**The rule: every run counts toward the level of its layout and kind of input, in its alphabet.** The simplest fair rule I could find, in four parts:

- **Latin text shares the layout's track**: every Latin-alphabet language, code, numbers, punctuation, capitals, books, quotes, lessons and your texts. They are typed with the same keys, so they measure the same skill. A key's own slowness stays with that key (each key and pair has its own entry), so code's braces or a list of capitals do not make English look slow, and a list of easy words cannot inflate the level, because the reading is the language's whole reference text and keys never typed stay at the cautious guess (`notes/xp-model.md`, table E).
- **Cyrillic and Greek each have a track of their own beside it**: `qwerty|keyboard|cyrl`. Their keys are other keys and their speed is another skill; sharing a pace corrupted the Latin level (finding 3). The track id keeps the old two parts for Latin, so every existing track is unchanged. A run's script is decided by the letters most of its keys were (`textScript`); a run with no letters at all (a numbers list) is Latin.
- **The level is read in the language typed most on the track**, about the last 2,000 words, not the one typed last. A list in another language moves nothing but its own keys until it is the one typed most. When it becomes the one typed most, the card says so: "Your level on QWERTY (US) is now measured on everyday Spanish, the language you type most on it." A run from no list (a book, a quote, a lesson) does not change the language.
- **A run typed through an input method counts like any other.** A letter made with a dead key is timed as the presses it took, which is the truth about typing it. A run in an alphabet the site has no word list in (Arabic, Hebrew, Chinese, and others a text of your own may be in) has no reference to be read against, so it counts toward your stats and not a level, and the card says that. Assisted, modified, flagged, failed and very short runs feed nothing, as before.

Keys a track has not yet pressed 20 times no longer set the run's pace once the track has a level (finding 4); a new track uses every key, as before, so a level still comes after a few runs. A track keeps up to 900 pairs, and when it has more, the pairs of small letters and spaces, which the references are made of, are kept before pairs with capitals, digits or signs (finding 5). A run sets the language only from the list it drew its words from (`result.skillList`).

Names. A track is named with its alphabet when that is not the layout's own: "QWERTY (US) in Cyrillic", "Russian (ЙЦУКЕН) in Latin", "QWERTY (US) in Greek on a touch screen". The card, Stats, the menu and the public profile all use `trackLabel` (or, in the Pages Function, `lib/og/u-meta.js`, which follows it). The public summary gains `script` only for a Cyrillic or Greek level, and the Worker accepts only those two values.

**The card's change** is now the table after the run less the table before it, both read by the same rule against the same reference. Before, it was the new reading less the stored one, so a change of reference or of rule showed as a gain or a loss the run did not make.

## 3. Solid keys and mastered words

What the page said, what the engine counted, and what the guide promised agreed with each other. The trouble was that the counts barely moved however much a person practiced. The simulator showed it: a typist climbing from 35 to 90 wpm over 600 runs had 2 to 8 of 26 letters solid and 0.2% to 4% of English 1k mastered, at every level, and never more.

Three causes, two of them bugs:

1. **The spaces were left out (a bug).** A level is an effective speed in words of five characters, the spaces between words included, as every speed on the site is. A key's speed was its own time alone, and a word's ran from the space before it to its last letter, without the space after. The space is the fastest key on the board, so every key and every word read 5 to 10% slower than the level it was compared with. A typist exactly at 65 wpm read their letters at about 59. Now a key's time is taken with its share of the reference's spaces, and a word runs from the space before it to the space after it (`keySpeed`, `wordSpeed`). A typist whose every letter is as fast as their level reads at their level.
2. **A word missed in the last 14 days was never mastered (a bug).** The commonest words are typed most, so they are missed most often in any two weeks: after "a whole bunch" of runs, nearly every short common word, the ones most likely to be fast, had a miss in the last fortnight and was struck off. A miss is already in the accuracy of the pairs it was made in, so the extra rule counted it twice. It is gone. The same check found that a missed word with an accent or in Cyrillic was cut short or lost ("café" kept as "caf", "été" and every Russian word dropped), because the cleaner used `\w`. It now keeps letters of every alphabet, which also fixes Practice my mistakes for those lists.
3. **The target is the next level's floor (the owner's decision 7, kept).** By its nature, a typist in the middle of a band has their faster keys solid and their slower ones not, the count grows as they near the next floor, and it starts lower again after a level-up, because the bar moves with them. That is surprising if it is not said, so the page now says it, with numbers: the heading names the speed and the level ("At 65 wpm, the floor of level 14:"), the solid letters are named, the average speed of the person's letters is given beside them, and the paragraph under the section says that the counts grow toward the next level and start lower again after it. It also says that a word's speed comes from the pairs of letters in it, so a word not yet typed can count.

With the fixes, in the simulator, the same climbing typist has 1 to 5 letters solid as a level begins and 7 to 9 near its top, and 0.1% to 8% of English 1k mastered as a level begins and 23% to 31% near its top; within a level the counts grow toward the next floor in 32 of 33 bands (`check-xp-levels`, G). At their own effective speed, between a quarter and most of their letters read as solid. The made-up typist's keys differ more than most people's (a pinky key is a fifth slower than a home key), so a real person may see more letters solid than this.

Stats now shows mastery for the list the level is read in and up to three more lists typed on the track in the last 30 days ("In Code: JavaScript, 12% of the words are mastered (11 of 91).").

Checked on the data path, and found right: per-key and per-pair windows (200 and 100 presses) and the pace window (3,000); rounding of stored entries; the 20-press and 5-press minimums; case (a capital is its own key, so "T" does not count for "t", and words are lowercased against lowercase pairs); punctuation and digits counted by kind; layouts (keys are characters, so a layout changes only which track); speed units (every target and speed on the section is converted). One display fix: the stored speed was rounded to the nearest tenth, so 64.96 wpm showed as "65.0 wpm" beside "Level 13 is 60 to 65 wpm"; it is now rounded down.

## 4. Existing profiles

Nothing is lost. Every stored track keeps its id, its table and its reading. A track from before has no language tally; the language it was read in starts the tally as if about two thousand presses had been typed in it, so its reading does not jump on the next run, and the language typed most takes over after about ten runs. The first run after the change shows the change that run made (both readings by the new rule), not the difference between the old rule and the new one; XP itself moves by a little at that run, mostly upward, because keys and words are read with their spaces.

Earlier runs are not credited again. The runs that were left out (those typed through a dead key or another input method) kept no keystrokes in the profile; their replays, where this browser still has them, are kept in the order they were typed, and feeding them now would put old speeds into today's pace, which would not be honest. A Latin track that took Russian runs before keeps their keys (they are never read against a Latin reference) and recovers its pace within about ten Latin runs.

Downgrade: a page of the previous build, if one is open, drops a Cyrillic or Greek track when it next saves (it does not know the three-part id). The Latin track is untouched, and the Cyrillic one is rebuilt by the next few runs.

## 5. Stats that did not load

Reproduced: with one module request failing once (a connection reset), the Stats dialog said "Stats could not be loaded" on that open and on every open after it, and /stats/ as a page showed the empty page for a profile with no runs. A slow processor (six times), a slow network and a profile of 2,000 runs did not break it; one failed file did. The cause: Stats was one module with about forty imports, and a browser keeps a module that failed to load as a failure for the life of the page (the site's D3 loader already worked around this). Asking again for the same address failed at once, so only a reload helped, which is what the owner did.

Fixed in three layers:

- **Stats is in parts.** `stats-boot.js` keeps only the imports every page already has; each chart and report is fetched when Stats opens, asked for again at once if it fails, and again under a new address when Try again is pressed. A part whose code did not come, or that throws on data it does not expect, puts one line in its own section, "This part of Stats could not be drawn.", with Try again; the rest is drawn (`stats/part-error.js`).
- **The dialog and the page ask twice** for Stats' own module, the second time under a new address. If the dialog still cannot load it, it says "Stats did not load, because part of it did not arrive. Check your connection, then", with Try again and a link that opens it as a page. The page says the same with a button that loads it again.
- **The service worker gives a failed module a second try** (the kept copy of this build if it has one, else the network half a second later), so most failures never reach the page.

Also fixed while there: Clear on the missed words loaded a second copy of the profile store (`profiles.js?v=1`), whose cached profile then disagreed with the page's.

## 6. For the owner

- **The 2 wpm hold is small at high speeds.** At 60 wpm a steady typist's level held still for sixty runs. At 120 wpm the reading wobbles by about four wpm run to run (the pace window is 3,000 presses, about five one-minute runs at that speed), and a steady typist moved between levels 22 and 25; at 205 wpm the level changed at about every other run. Your decision 5 sets the hold at 2 wpm. Two ways to steady it: a hold of 2 wpm or 3% of the speed, whichever is larger; or a pace window of about ten runs at any speed (in seconds typed, not presses). I have left it as decided; the simulator prints both numbers on every run.
- **The target for solid keys and mastered words** is the next level's floor, as decided; the page now explains why the counts start lower after a level-up. A fixed target (say 40 wpm) would let the counts only grow; a target at the current level's floor would show about half the keys solid at any level. Either is one line in `skill-view.js` and `skill.js`.
- **Levels in other alphabets.** Cyrillic and Greek have lists, so they have tracks. Any other alphabet counts toward stats but not a level until the site has a word list in it.
