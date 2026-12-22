# Races, replays, and boards: the polish

The owner, December 20, 2026: "Plan 1-12 as you see fit", with a list of stats to compare. Not for us: lobby chat or any free text between people, an About me, anything kept for a paid plan.

A companion to plans/rating-and-competition.md (the rating plan). Items that need the rebuilt rating say so and wait for its P1. The board (private) shows the screens marked below: https://claude.ai/artifact/XLKcthoDx7YwysHhgjUUsC#polish

Each item was checked against main at 146d6c19 before it was planned. "Have" means the site does it now; "part" means some of it; "new" means nothing like it.

## The twelve items

| # | Item | What is there | Plan |
|---|---|---|---|
| 1 | What each mistake cost in the replay | New. The run detail shows each word's speed and what was typed wrong (`stats/run-detail.js`), not the cost. | S2 |
| 2 | Find a name on a board; jump to your place | Part. Every board already shows the top ten, the places around yours, and folds the rest (`lb/standing.js`, `foldBoard`). There is no search for a codename. | S3 |
| 3 | Save a result as a picture | Have. Share's More ways to share offers the picture, drawn in the site's look with the codename and the rank's patch (`share/local-card.js`, `lib/og/card.js`, release 38), beside the link and the video. Nothing to build. | none |
| 4 | Scroll ahead before the first key | New for the typing text. | S4 |
| 5 | One key back to a text just skipped | New. Enter on the results card starts the next text; nothing goes back. | S4 |
| 6 | Race now averages between races | Part. The Race page says how many races the whole site ran today (`pages/race-page.js`), not your own. | S5 |
| 7 | Open lobbies show text, maker, and kind | Part. The list already carries the maker's codename, picture, rank, the board and the kind (`live/open-rooms.ts`); not the text. | S5 |
| 8 | Seat held, idle to watching, rematch by agreement | Part. A lobby seat is held 30 seconds after a dropped connection, and a race seat for good (`live/limits.ts`, `RECONNECT_GRACE_MS`). Race again asks the others, and each joins only if they choose (`live/again.ts`), so a rematch already needs both. An idle racer is not moved. | S5 |
| 9 | Watching a duel: follow whose view | Part. The watch view draws every cursor on one text (`live/watch-view.js`); it does not follow one racer. | S5 |
| 10 | Profile best runs show difficulty and length | New. A row shows the run's name and accuracy (`pages/u-boot.js`). Needs the rating's difficulty (rating plan, P1). | S6 |
| 11 | A Settings switch for the jump to the results | New. The page always scrolls to and focuses the results (`practice-boot.js`). | S1 |
| 12 | The key heatmap moves with the replay | New. The replay (`share/replay.js`) draws no keyboard; the Stats heatmap is still. | S2 |

## The stats

| Stat | What is there | Show it? Recommended |
|---|---|---|
| Longest stretch without a mistake in a run | New. | Yes, in the run detail in Stats, not on the results card, which is full. |
| A rated run's place among your best runs and the rating it added ("+14, your 12th best") | New; it needs the rating (P1). | Yes, one line on the results card of a rated run. |
| Raw speed that leaves out time spent on mistakes | Ours differs: raw counts every key over the whole run (`metrics.js`, `rawWpm`), so it is never below speed. | No new speed. Item 1 says the same thing plainly: "Mistakes cost you 4.1 wpm." |
| A difficulty-adjusted typical speed over many rated runs | Part: measured speed (the level's speed, from every kind of typing) and, after P1, the rating's points. | Do not add a third speed. Measured speed stays beside the level; the rating's breakdown shows "an average run of 67.2 points". Neither replaces the other: one is skill across everything, the other this season's competition. |
| Per text: how many people typed it and how many times, its difficulty and length | Part: `text_speeds` (migration 0024) counts runs of each text by speed band, not people. | Yes, on a quote's own board and in the reader: "Typed 312 times by 141 people. Difficulty 1.04, 272 characters." People are counted from rated runs (`rating_runs`), never named. |
| Replay letters colored by each one's speed | Part: the run detail tints each word by its speed. | Decided (owner, December 20, 2026): yes, letters by default, with a setting for whole words only. See S2. |
| Boards for time typed, characters typed, and average speed by country | Time typed: have (the time-typed board, Service). Characters typed: new. Country: no data. The site holds only the flag a person chooses to wear from the Shop, and the privacy page says a flag says nothing about where a person lives; the analytics' country is anonymous and never joined to an account. | No board for characters (time typed says it). No country board: it would need a location the site does not keep and has promised not to infer. Decided (owner, December 20, 2026): a board by flag worn, labeled as flags, never countries. See S3. |

## Phases, in the order recommended

Release numbers are the coordinating session's to give.

### S1. After a run (small, any time)

- Settings, After a run: **Move to the results**, starts on (the jump as now); off, the page stays where it is and a line under the text says "Results below" with a link. Settings id `pref-resultsJump`; the guide's after-a-run table; `anchors`, `voice`, `calm` (settings-after-a-run), `screen-reader` (focus still moves to the results heading when on).
- After the rating's P1: the rated run's line on the results card, "+14 to your rating, your 12th best run". `check-rating` pins it.
- The longest stretch without a mistake, in the run detail: "Longest stretch without a mistake: 143 characters." Worked out in `metrics.js` (`analyseRun`), so the replay and Stats agree; `check-run-detail` or the nearest gate.

### S2. The replay: mistakes and the keyboard

- **What each mistake cost**, from the keystroke log in `metrics.js`, pure, so the server, the replay and the Coach read the same numbers. For each mistake: time to notice (from the wrong key to the first Backspace), time to fix (from that Backspace to the right key in its place), and the speed lost (the run's speed with that time taken out, less its real speed). The replay lists them under the text, worst first, each one a button that jumps the replay there: "the: 1.2 s to notice, 0.6 s to fix, 0.9 wpm." A line sums them: "Mistakes cost you 4.1 wpm."
- **The Coach**: a finding when noticing late costs more than fixing ("You notice mistakes late. They cost 2.6 wpm a run."), through `engine/coach/findings.js` and `words.js`. `check-coach`.
- **Replay speed colors** (owner, December 20, 2026): the replay tints each letter by its speed against the rest of the run, by default. A setting in Settings, After a run, **Replay speed colors**, a segmented control of **Letters** and **Words**, starts on Letters (every feature starts on); Words tints whole words, as the run detail's strip does now. Anchor `/settings/after-a-run/#pref-replayColors`. Help line: "How the replay colors your speed: each letter, or each whole word." Guide sentence, in the replay's part: "The replay colors each letter by how fast you typed it against the rest of the run; Replay speed colors, in Settings under After a run, switches it to whole words." The tint mixes the theme's own colors, so every theme reads; a letter's speed is also in its name for a screen reader. Gates: `anchors`, `voice`, `calm` (settings-after-a-run), `screen-reader`.
- **The heatmap moves with the replay**: the replay draws the run's keyboard (the live keyboard's still drawing, `viz/live-keyboard.js`), each key warming as it is pressed up to that moment, so scrubbing back cools it. Off under reduced motion only in its fades. `check-share-replay` or the nearest gate; `typing-perf` does not apply (not the typing page).

### S3. Boards: find a name

- One field above every board, "Find a codename". The account service answers `GET /lb/find?board=&period=&handle=` with that place and the four around it, and the page draws them as the fold already draws yours (`foldBoard`). Your own place keeps its row; a button **Your place** scrolls to it. A blocked person is never found. The Rating page's list and the weekly league boards get the same field.
- **The flag board** (owner, December 20, 2026): a board of flags worn, under Leaderboards, named **Flags**, never "countries". Each row is a flag with its name, the number of people flying it, and their average rating; tapping a flag lists the people flying it by rating. Only people who wear a flag, with Show my flag beside my codename on, appear; taking the flag off, or turning that switch off, takes them off the board at once. A line on the board itself says: "A flag is an item anyone may fly from the Shop. It says nothing about where a person lives." The privacy page gains one sentence, which covers this board and the place by flag on the profile's Performance card (rating plan, P2) together: "While you fly a flag, you are counted on the Flags board, and your profile shows your place among the people flying the same flag, with your rating; take the flag off, or turn off Show my flag beside my codename, and both go at once." One decision covers both (owner, December 20, 2026). Worker: a read over the codename flag column (`social/codename-flag.ts`) joined to `ratings`; no new data kept. Drawn on the board at 390 and 1440 px. The Performance card's place by flag (rating plan, P2) follows from this decision and reads the same rows. Gates: `public-clean` (no country named as a place a person lives), `voice`, `no-cut`, `calm` (the new page), `screen-reader`, Worker test.
- Gates: `leaderboards-hub`, `no-cut`, `screen-reader`, `calm` (leaderboards, rating). Worker test for find.

### S4. The typing page: looking ahead and going back

- **Scroll ahead**: before the first key, a long text (a book, your texts, a long fact, a song, the year's text) scrolls with the wheel, a swipe or the arrow keys; the first key brings it back to the start at once, with no animation under reduced motion. `typing-perf`, `keyboard-nav`, `screen-reader`.
- **Back to a skipped text**: the page keeps the texts drawn this visit, in order, for every mode that draws one (quotes, facts, songs, dialogue, poems and the rest). On the results card, **Shift + Enter** goes back one text, as Enter goes forward one; going forward after going back returns the same texts in the same order before drawing new ones. A button, **Previous text**, sits beside Next. Keys: see Open decisions, 1. Guide keyboard-shortcuts; `keyboard-nav`, `voice`.

### S5. Live races

- **Between races** (item 6), on the Race now lobby and finish: "Your last 10 races: 68.20 wpm. Last 25: 67.00. Last 50: 66.10. Today: 7 races." (speeds to two places in the person's unit, the site's rule) From the races the service kept (`live_races`), signed in only. Never "session".
- **Open races show their text** (item 7): the first line of a quote with its author, or the kind and length ("Words, 25 words"), beside the maker and the kind already there. Built as nothing more (coordinating session, December 21, 2026): live races are words races of 10 to 100 words whose text is drawn at the countdown, so a lobby has no text to show, and the list already reads "25 words · 2 of 8 seats taken", the kind and length. A quote's first line waits until quotes can be raced live.
- **An idle racer moves to watching** (item 8): a racer with no key for 20 seconds after the start, or 20 seconds after their last key, is moved to the watchers, said in one line to them ("You were moved to watching after 20 seconds without a key"), and their run ends unfinished, which counts nowhere. The seat held 30 seconds and Race again by agreement stay as they are.
- **Follow a racer when watching** (item 9): a segmented control of the racers' codenames (a pop-up button with more than three): the text scrolls with that racer's cursor, and the stats line beside it is theirs. Starts on the leader.
- Gates: `live`, `race-first-frame`, Worker `live.test.ts`, `screen-reader`, `calm` (race, race-live).

### S6. Profile best runs (after the rating's P1)

- Each verified best run shows its difficulty and length under its name: "Difficulty 1.04, 272 characters". `public-profile`, `no-cut`.

## Decisions

The owner answered all four on December 20, 2026, through the coordinating session.

1. **The key back to a skipped text.** Decided as recommended: Shift + Enter on the results card, the mirror of Enter, with a Previous text button. Shift + Enter skips a sentence only while typing a book, never on the results card, so the two do not meet.
2. **Idle time before watching.** Decided as recommended: 20 seconds without a key.
3. **Letters colored by speed in the replay.** Decided against the recommendation: letters by default, and Replay speed colors, in Settings under After a run, switches to whole words. See S2.
4. **A board by flag worn.** Decided against the recommendation: a Flags board, labeled as flags and never countries, with the privacy page's point on the board itself; only people who wear a flag appear, and taking it off removes them. See S3.
