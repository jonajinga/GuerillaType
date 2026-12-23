# The results card's sections, and one chart for all of them

Written December 23, 2026, at the owner's request of the same day: "I feel like we can still greatly improve and expand upon the results cards sections (just the sections right now) and I also feel we can use charts.js or whatever we use form much more robust and interactive and customizable graphs/charts/tables etc. thoughts?"

This is a plan and a set of drawings. Nothing here is built. The owner chooses, and each release then takes the next free number; RS1 to RS8 are working names, and section 9 is the builder's brief for RS1, which the owner has approved.

**The scope** is the seven sections that open under Details after a test. The headline figures, a race's finish, and the Stats page are outside it. The shared chart is made so that those can take it later, and section 7 says how.

**The boards** are a private page, with a working model of the chart and the table. The coordinating session holds its address. The model's files are in `notes/boards/results-sections/` and are not part of the built site.

## The rules this plan keeps

- Every figure, line, and row is computed from the run or the person's own history, or it is left out.
- Text is never cut off. A label on an axis that does not fit is left out, never shortened; a table's cell wraps.
- Nothing is told by color alone: each line has its own stroke, and a mistake is a cross.
- Every control is a real button with a 44 px target. Up to three short choices are a segmented control, and more are a pop-up button with a list. No chips, no underlined text that acts as a button.
- Fewer words. A section answers first with a figure and a press; what needs explaining sits behind an i.
- Every sentence holds with accounts on and off. Nothing in this plan needs an account.
- A ceiling in `plans/quiet.md` only goes down, and only the owner raises one. Section 6 names the one decision that would touch a ceiling.
- No code is copied from any other site or from any GPL or AGPL source. The model was written fresh.

## 1. What is there today

Checked against the code and a build of December 23, 2026, at release 793, with four stand-in runs typed in a browser: a first run, a short clean run after six others, a run of 100 words with many mistakes, and a run on a profile of 1,000 seeded runs. Each was read at 390 and 1440 px in both themes.

The sections were put in the order of a person's questions in releases 682 and 683 (December 22, 2026). That order is sound and this plan keeps it, with its seven sections. Section 8 makes them eight, at the owner's word.

| Section | The question it answers | What it draws now |
|---|---|---|
| Coaching | What should I practice? | Up to three findings, each a name, one figure, and one press. Then Keys to work on: the keyboard with the weak keys marked, and "Your keys averaged 68 ms in this run." |
| Compared with you | Was it good, for me? | Personal best in a sentence. Speed as a small line of the last ten runs of the test with the usual across it. Accuracy in a sentence. Today's time typed. |
| Chart | What shape did the run have? | Speed and raw speed by the second, a cross at each mistake, a readout under the pointer and the arrow keys, and one line of figures: raw, consistency, fastest second, exact time. |
| Words | Which words? | Missed words by name with Practice my mistakes. The three slowest with Practice slow words. Counts of characters. Each word: a second chart, speed by the word, then every word as a tinted strip. |
| Replay | Let me watch it. | The run played back, with a keyboard, four speeds, a bar, and what each mistake cost. |
| Earned | What did it earn? | Coins, service points, achievements, measured speed, and the missions that moved. |
| This run | Housekeeping | Tags, the quote's marks, the source, and Also: a row of buttons. |

### What was found, that the owner was told otherwise

1. **The card's chart is not all our own drawing.** It is drawn by `stats/run-detail.js` by hand, and then drawn a second time with d3 for a smoother line and rounder labels. Opening the Chart section on the practice page fetches d3: 283,064 bytes, 80,970 as sent with brotli (measured in the build). `viz/race-chart.js`, which the owner was told draws it, draws a race's and a duel's chart only.
2. **There are five chart modules and two looks.** `stats/run-detail.js` (the card, a shared run, a history row), `viz/race-chart.js` (races and duels), `viz/trend-line.js` (Compared with you), `stats/line-chart.js` and `stats/viz-trend.js` with a d3 twin (Stats), and a sixth drawing inside `practice-boot.js` for speed by the word. Each has its own axis rules. Only the race chart has a table, and only two can be read with the arrow keys.
3. **The card's chart has no table.** `plans/accessibility.md` asks that every chart have one.
4. **The chart's switches are a long way from the chart.** Its lines, smoothing, and height are in Settings, under After a run. A change there turns the card's layout into Custom, because the chart's choices are kept as part of the layout.
5. **Compared with you is thin.** After a first run it holds one row, "Today: Under a minute". With a long history it still draws ten runs, with no axis, no dates, and nothing to point at. The profile keeps up to 1,000 runs.
6. **Keys to work on has no press.** The button that practices them, Practice weak keys, is in This run, under Also, five sections away.
7. **Speed by the word is drawn in Words**, in a different look from the Chart section, with no labels along its foot and nothing to point at.

### What a run holds that Details does not show

All of this is already measured or kept. None of it needs new storage.

| Held | Where | Shown in Details today |
|---|---|---|
| The person's last 1,000 runs: speed, raw speed, accuracy, consistency, date | the profile's history | ten speeds, as a line without dates |
| The keystrokes of the newest 50 runs and of every personal best | `engine/replay-store.js` | only this run's |
| Speed for each quarter and each half of the run | `analyseRun`, and `q4` and `eh` on a kept run | only as a finding in Coaching, when it crosses a limit |
| The longest clean stretch | `analyseRun` (`cleanStretch`) | no; a shared run's page shows it |
| Presses, misses, and time for every key of the run | the run's key table | the marked keys' tips only |
| When each word began and ended | `words[].a`, `words[].b` | no |
| The cost of each mistake | `mistakeCosts` | in Replay only |

## 2. Our own chart, or a library

The owner asked about Chart.js. It was weighed fairly, with one lighter library of the same kind and with d3, which the site already carries. Sizes were measured on December 23, 2026 from the packages as published, bundled and minified with esbuild, and compressed with brotli as Cloudflare sends them. Times were measured in the container's Chromium at four times slower, the middle of five runs, for a chart of two lines of 95 points; they compare the choices with each other and are not what a phone will show.

| | Our own SVG (the model) | Chart.js 4.6 | uPlot 1.6 | d3 7.9 (on the site now) |
|---|---|---|---|---|
| Sent, brotli | 4,677 bytes for the chart and 693 for the table. An estimate for the finished pair: 9,000 to 11,000 | 55,174 for a line chart alone; 61,157 with its zoom add-on and the gesture library that needs | 19,834, and 605 of CSS | 80,970 whole; 27,147 for the parts a chart with zoom needs |
| License | CC0, ours | MIT | MIT | ISC |
| Draws on | SVG | canvas | canvas | SVG, but it is a kit: the chart is still ours to write |
| Themes | Reads the site's CSS variables as it stands, so both themes and every built theme work with no code | Colors are passed in script. Each theme change must be caught and the chart drawn again | the same as Chart.js | as our own |
| Keyboard | Ours: arrows, Home, End, zoom keys | none built in | none built in | none built in |
| Screen reader | A slider with a spoken value at each place, a summary, and a real table | A canvas is one picture. All of it would be ours to add beside it | the same | as our own |
| Text | Real text: it follows the person's font size, is measured by calm's `tiny` rule, and can be selected | Painted. calm cannot measure it, and it does not grow with the person's text size | the same | real text |
| Not cut off | We choose which labels to leave out | Its labels are skipped or turned by its own rules | its own rules | ours |
| Printing | Prints sharp, in the print style's ink | Prints as a picture, in the theme it was drawn in, unless drawn again for print | the same | as our own |
| Motion | None unless we add it | Animates by default; must be turned off for reduced motion | none | none |
| First draw, four times slower | 75 ms | 150 ms | not timed | not timed |
| Reading one place, four times slower | 4.6 ms | 9.6 ms | not timed | not timed |
| Where canvas wins | | Tens of thousands of points | the same, and it is the fastest of the three | |

A run on this site is at most a few hundred seconds, and a history at most 1,000 runs. A long endurance run can be thinned to one point for each pixel before it is drawn. The site does not have the amount of data that a canvas is for.

**Recommendation: our own chart, as SVG, one module for every section.** A library would send five to twelve times the bytes, and the parts this site cares most about (themes, the keyboard, a screen reader, text that is measured and never cut, print) would still be ours to write around it. The owner's instinct that the charts can do far more is right; the way to it is one good chart of our own in place of five uneven ones.

It also takes d3 off the practice page. The smooth line that d3 was fetched for is forty lines of our own (in the model, `smooth`). d3 stays for Stats until Stats takes the shared chart (section 7).

## 3. The shared chart and the shared table

Two modules: `viz/chart.js` and `util/data-table.js`. The model in `notes/boards/results-sections/` works as described here, except where marked.

### What the chart does

- **Read any place.** A line of figures under the chart names the place and gives every shown line's figure there. It is under the chart, never over it, so it hides nothing.
- **Look closer.** A stretch of the run fills the chart. A strip under the chart shows the whole run and the stretch in view. It appears only when there are more than 30 places, so a short run has no zoom at all.
- **Choose the lines.** One pop-up button, Show, lists each line with a switch and its own stroke.
- **Compare.** The same list offers Your best run and Your last run of the same test, drawn from keystrokes the browser already keeps. Your usual is a level line.
- **Two measures along the foot** where a section has them: Seconds or Words, a segmented control. This takes the place of the second chart in Words.
- **A table.** One button turns the chart into a table of the same figures, for the stretch in view, that sorts by any column.
- **Follow the replay** (RS6): pointing at a place moves an open replay there, and the replay moves the chart's line as it plays.

### How each person reaches it

| | Read a place | Look closer | Choose and compare | Table |
|---|---|---|---|---|
| Mouse | Move over the chart | Drag across a stretch; double click for the whole run; or pull the strip's handles | Show | Table |
| Touch | Drag a finger along the chart. Up and down still scrolls the page | Pull the strip's handles, each 44 px. A pinch does the same (not in the model) | Show | Table |
| Keyboard | Left and right, Home, End; Page Up and Page Down move ten | Plus and minus around the place read, 0 for the whole run; the strip's handles take the arrow keys | Show opens with Enter; up, down, and Escape inside it | Table; a header sorts with Enter |
| Screen reader | The chart is a slider. It speaks a summary first, then "0:52: Speed 58, Raw speed 75" at each step | Each handle is a slider that speaks its time | A menu of switches and choices, each with its state | A real table, with a caption and sorted columns announced |

No gesture is the only way to anything. Nothing moves by itself: the chart has no animation, so reduced motion needs no rule.

### What a person can change, and where it is kept

| Choice | Where it is made | Kept |
|---|---|---|
| Which lines show; what to compare with | Show, on the chart | `preferences.charts.<chart>` |
| Seconds or Words; Speed or Accuracy | the segmented control | the same |
| Chart or table, and a table's sort | Table, and the table's headers | the same |
| Runs shown in Compared with you: 10, 30, or all | Show | the same |
| Smoothing, height, and whether the scale starts at zero | Settings, as today | as today |

`preferences.charts` is one small object in the profile, so it syncs with an account and goes into the settings file like every other setting. The stretch in view is not kept: each run opens whole.

The three switches for the lines in Settings stay and write the same values, so Settings and the chart never disagree. They leave the layout: turning a line off no longer makes the card Custom. A stored `cardChart` is read once as the starting value.

### What it costs

- **Bytes.** The model's chart is 13,400 bytes minified and 4,677 with brotli; its table is 1,402 and 693 (measured). Finished, with the pinch, right-to-left texts, the person's unit, and thinning for long runs, the pair should come to 9,000 to 11,000 bytes with brotli (an estimate). Against that, the practice page stops fetching d3 (80,970), and `stats/run-detail.js` loses its two drawings.
- **Time.** First draw 75 ms and 4.6 ms to read a place at four times slower (measured on the model). The chart is still drawn only when its section opens (release 755), so the card comes no later.
- **The DOM.** About 45 nodes for a chart of two lines, and one path for each line however long the run.

### The table

A header is a button; the first press sorts figures from the largest and names from A; the column says how it is sorted. The first column is the row's name. Long tables show twelve rows and a button, "All 95 rows". On a phone a table shows the columns that fit and the rest wrap under their headers; nothing scrolls sideways.

## 4. Each section: what would change

More is not better by itself. Three sections change little or not at all. Section 8 adds what the owner asked for after seeing the boards: Missions on its own, new names, and a last section with a purpose.

### Coaching

- **Weak today:** Keys to work on has no press; its one sentence is a figure dressed as a sentence; the keyboard shows misses and slowness in one tint, so a slow key and a missed key look alike.
- **Change:** a segmented control, Missed or Slow, says what the keyboard is tinted by. Table lists every key of the run: presses, missed, average time. Practice weak keys moves here from This run. The sentence becomes two figures: Average key, and Slowest.
- **Stays:** the three findings, as they are.

### Compared with you

- **Weak today:** ten runs with no dates; two sentences where two figures would do; one lone row after a first run.
- **Change:** the shared chart, with a dot for each run of this test, the usual and the best as level lines, and this run's dot filled. Speed or Accuracy on a segmented control. Show chooses the last 10, the last 30, or all. Table is the list of those runs. One line of figures under it takes the place of the three rows: This run, Usual, Best, Accuracy and its usual, Typed today.
- **Goes:** the section itself, until there are three runs of the test to compare with. A first run has nothing to be compared with, and the head already says "Your first result".

### Chart

- **Weak today:** no table; nothing to compare with; a long run cannot be looked at closely; its switches are in Settings; d3 is fetched for a curve.
- **Change:** the shared chart with everything in section 3. Seconds or Words along the foot. The line of figures under it stays as it is.

### Words

- **Weak today:** a second chart in a second look; the strip reads in order only, so "which words were slowest" beyond the first three has no answer.
- **Change:** the chart by the word moves to the Chart section. Every word becomes In order (the strip, as today) or Table (word, speed, mistakes, fixed), sorted from the slowest. The row's name changes from Each word to Every word.
- **Stays:** Missed words, Slowest words, and Characters, as they are.

### Replay, Earned, This run

- **Replay:** no change to its face. In RS6 it and the chart follow each other.
- **Earned and This run:** see section 8.

## 5. The releases

Each is worth having alone, and each leaves the card whole.

| | What a visitor gets | Files, mostly | Gates it touches |
|---|---|---|---|
| RS1 | The Chart section on the shared chart: the same lines and readout, a Show list, and a table. The practice page no longer fetches d3. | new `viz/chart.js`, `util/data-table.js` and their CSS; `stats/run-detail.js`; `util/results-layout.js`; `settings-card.js`; `profiles.js` | results-details (E), results-card, results-settings, results-layout, stats-history, share-replay, speed-units, screen-reader, tooltips, calm, typing-perf, lighthouse, voice, changelog; a new gate, check-chart |
| RS2 | Look closer, and Seconds or Words. The second chart leaves Words. | `viz/chart.js`, `practice-boot.js` | results-details (E, F), results-guard, calm, check-chart |
| RS3 | Compare with your best run, your last run, and your usual. | `viz/chart.js`, `engine/replay-store.js` (read only) | results-details, check-chart, engine-math |
| RS4 | Compared with you as a chart of the runs, with its table and one line of figures. | `practice-boot.js` (`comparedRows`), `viz/trend-line.js` goes | results-details (D), results-faults, results-card, calm |
| RS5 | Tables in Words and in Coaching; Missed or Slow on the keyboard; Practice weak keys beside the keys. | `practice-boot.js`, `viz/results-keyboard.js` | results-details (F), coach, onscreen-keyboard, results-faults, tooltips, calm |
| RS6 | The chart and the replay follow each other. | `share/replay.js`, `viz/chart.js` | share-replay, results-details (G), check-chart |
| RS7 | Eight sections and their names: Missions on its own, and Run log in place of This run (section 8). | see section 8 | see section 8 |
| RS8 | A note on a run (section 8). | see section 8 | see section 8 |

check-chart, new in RS1, holds the chart itself on a page of fixed runs: every line's figures against hand-worked ones, the summary and each spoken value, every key, the table's rows equal to the chart's points, no text under 12 px, no label cut or overlapping at 320, 390, and 1440 px, both themes, print, and that no request leaves for d3 from the practice page.

Every release changes a sentence the guide's map or a gate pins, so each changes that gate in the same commit, and each has its What's new entry.

### Ceilings

calm opens Details with its sections closed, as a visitor finds them, and holds it at 10 words, 7 controls in the first screen, and 0.3 of a screen. Everything in this plan is inside a section, so **no ceiling needs raising** for RS1 to RS6, while every section stays closed until pressed.

The chart's own bar is held to three controls (the segmented control, Show, Table) by check-chart, at one line at 390 px, whatever is added later. More choices go into the Show list.

## 6. Open decisions

Each has a recommendation. None holds up RS1 except the first.

1. **Our own chart, or a library?** Recommended: our own, for the reasons in section 2.
2. **Should Chart open by itself after a run?** It would put the chart one press closer and would raise three of Details' ceilings (controls in the first screen from 7 to about 12, and the height). Recommended: no. A section a person opened stays open on the next card already, which gives the same to anyone who wants it.
3. **A Show list, or a legend that is pressed?** A legend whose names are switches is one press shorter, but it is a row of small chips, which the owner has asked not to have. Recommended: the Show list.
4. **May a line's switch on the chart stop making the layout Custom?** Recommended: yes. A person who hides the raw line has not rearranged their card.
5. **Compared with you after a first or second run:** leave the section out, or keep it with today's time alone? Recommended: leave it out until there are three runs of the test.
6. **Compare with your best run:** on an account, a best's keystrokes come from the service; off it, only this browser's are there. Where there are none, the choice is left out of the list. Recommended: as written, with no sentence explaining its absence.
7. **A Copy button on a table,** to paste the figures elsewhere. Recommended: not now. It is one more control on every table, and nobody has asked.
8. **Accuracy as a line on the run's chart.** It needs a second scale, and two scales on one chart mislead. Recommended: no; mistakes stay as crosses, and accuracy has its own view in Compared with you.

## 7. Later, outside this plan

Written down so the chart is made to take them, and so that no release here closes the door.

- **A race's finish and a duel** draw several racers and a Gap view. The shared chart takes a list of named lines with strokes, so `viz/race-chart.js` can move to it and keep its own figures (`viz/race-story.js`).
- **Stats** has the trend, the month, and each report's line. When they move, `stats/line-chart.js`, `stats/viz-trend.js`, and their d3 twins go, and d3 is left to the character table, the fingers, a history row, and the games that draw with it. When those move, 80,970 bytes leave the site.
- **A shared run's page** already draws by hand and takes RS1 for nothing.

## 8. The owner's first answer: eight sections, their names, and the last one

The owner, December 23, 2026: "for the reuslts card i want missions in its own section. i also want the names of those sections improved and to match tone/theme/etc. this run as a section doesn't make much sense with just tags and also, need to improve that as well".

The owner has not yet said to build. This section adds to the drawings, and one release, RS7, to section 5. It stands alone and can come first.

### Missions, a section of its own

Missions were a section until December 22, 2026, when release 682 made them the last part of Earned. They come out again, and stand right after Earned: what the run earned, then what it moved toward. Seven sections become eight.

Each row is one task: its name, its progress, what this run added, the mission it belongs to with what that mission pays, and, on the row nearest its end, one press that starts the run that finishes it. A task's own pay is shown only where the data holds one; a daily task pays through its mission, so the row names the mission's pay.

| The run | What the section shows |
|---|---|
| Moved several tasks | Up to three rows: the nearest to its end first, then those finished by this run, then the rest. All missions at the foot. |
| Finished a task | The row reads Done, with its bar full and this run's part marked. |
| Left one nearly finished | The row says what is left ("1 minute to go") and has the press ("Take a 1-minute test"). |
| Moved none | One row, under the small word Nearest: the task closest to its end, with its press. |

**When nothing moved, show the nearest task and do not drop the section.** A section that comes and goes is harder to find than one that is always in its place, and the press is the useful part. A run that counts toward no mission (a race, by the rule that races have none) has no Missions section.

**What is left in Earned:** coins, service points, achievements and ribbons, and measured speed. The coins a finished mission paid stay in Earned's coin line, where every coin of the run is counted once.

The switch in Settings comes back as its own (`pref-cardSection-missions` is an alias of Earned's today). `SECTION_PARTS` already keeps "missions" apart from "earned", so a person who hid Missions before December 22 still has it hidden, and nothing stored needs converting. The mark `sections:7` becomes `sections:8`.

### Names

The rules a name was held to: it says what is inside to a person who has never opened it, without its i; it is not the name of another thing on the site; it glorifies nothing; it sits on one line at 390 px; and the eight read as one family.

Two of the coordinating session's starting names are taken and were set aside. **Pace** is the name of a game's speed setting and of a line in the field report. **Word by word** is a choice in the tape's settings and the title of a race's chart.

| | Now | 1. Plainest | 2. In the site's voice | 3. Most in character |
|---|---|---|---|---|
| What should I practice? | Coaching | What to practice | **What to train** | Orders |
| Was it good, for me? | Compared with you | Compared with before | **Against your record** | Your record |
| What shape did it have? | Chart | Speed | **Speed** | Ground covered |
| Which words? | Words | Words | **Words** | Roll call |
| Let me watch it. | Replay | Replay | **Replay** | Replay |
| What did it earn? | Earned | Earned | **Earned** | Pay and honors |
| What did it move toward? | (in Earned) | Missions | **Missions** | Missions |
| What exactly was this run? | This run | About this run | **Run log** | Field notes |
| Words, for a new visitor | 10 | 11 | 10 | 12 |

**Recommended: the second set.** Train, record, missions, and log are the site's own words, beside the Service book and the Pay book, and each name still says what is inside. Chart becomes Speed because "chart" names the form and not what it shows. Words, Replay, and Earned are right already; a name is not improved by being changed. The third set has more color and fails the first rule three times: Orders, Ground covered, and Roll call each need their i.

The last row is calm's count of words in opened Details for a new visitor, who has no comparison yet. The ceiling is 10. The second set keeps it; the first and third would need the owner to raise it. This is counted by hand and calm decides.

**Every place a name appears**, so the rename is one release:

- The names themselves: `util/results-card-view.js` (`RESULT_SECTIONS`) and `util/results-layout.js` (`SECTIONS`, `SECTION_NAMES`, `SECTION_PARTS`, the mark).
- Settings: `util/settings-copy.js` (the seven switches' names and explanations, and one more), `util/settings-meta.js` (the words Search finds them by), `partials/settings/after-a-run.njk`, `pages/settings-card.js`, and `pages/settings-page.js` (`ALIASES`).
- Search and the command line read the same copy, so they follow with no change of their own.
- The guide: `the-results-card.md`, `results-card-layout.md`, `after-a-run-settings.md`, and `personal-bests-in-stats.md`, and the guide's map.
- Words that name a section in passing: `engine/coach/` (four files), `viz/trend-line.js`, `pages/stats-boot.js`, `partials/practice/typing-shell.njk`, and `_data/site.js`.
- Gates that pin a name: check-results-details, check-results-settings, check-results-faults, check-results-modes, check-results-card-best, check-coach, check-missions, check-screen-reader, check-share-replay, check-settings-pages (and `lib/settings-pages/before.json`), check-practice-followups, and `lib/results-card/parts.mjs`. Each changes in the same commit as its sentence.
- Anchors: none is lost. A section's id (`results-sec-chart`) and a switch's id (`pref-cardSection-chart`) stay as they are; only the words shown change. `npm run anchors` needs no alias.

**Icons.** The owner said yes to icons beside the headings (section 8, The owner's answers). One for each of the eight, from the family in `art/icons/` and by its standard: 20 px, ink alone, before the name, with 12 px between them, on the heading's own line. The name still leads: the icon is hidden from a screen reader (`aria-hidden`), the heading's words are its whole name, and no heading is ever an icon alone. The same icon stands beside the section's switch in Settings. An icon is not a word, a control, or a piece of text, so calm's figures for Details do not move; check-results-details holds that each heading has one icon of 20 px and that the name's left edge is the same on all eight rows. Where the family already has the picture of the same thing, it is used: the Missions page's for Missions, and the Replay button's for Replay. The other six are new:

| Section | Icon's name | What it shows, as drawn |
|---|---|---|
| What to train | `to-train` | A key in the sights. A target on a key was too near Letter practice's icon. |
| Against your record | `against-record` | This run beside the taller mark it is set against. A dot over dashes was too thin at 20 px. |
| Speed | `speed-line` | The line in a frame. Ticks under it were finer than the rest of the family. |
| Words | `words` | Three short bars of unequal length, the middle one underlined |
| Replay | `replay` | The site's own drawing: the heading is the same subject |
| Earned | `earned` | A coin beside a ribbon |
| Missions | `missions` | The site's own drawing: the heading is the same subject |
| Run log | `run-log` | A clipboard. A folded page was too near Letter's icon. |

The icon session drew them on December 23, 2026, on `task/icon-results`, and reports that the icons gate, the family's measurements, voice, and public-clean pass there; its sheet is `art/icons/review/2026-12-23-results.png` on that branch. They are not on this plan's branch, and RS7's builder brings that branch in first. A template uses one with `{% inlineSvg "to-train" %}`. Where the card's script draws them, the names go in the `icons:start` line of `util/results-card-view.js`, not `util/icons.js`, so the page loads only those; then `scripts/gen-icons.mjs` and `npm run icons`. The size is written in rem: 1.25rem.

### This run: what it is for

Everything it holds was given the place where a person would look for it.

| It holds now | Where it belongs | Why |
|---|---|---|
| Practice weak keys; Practice the keys you mixed up | What to train, beside the keys | A button beside what it acts on |
| View stats | Against your record, as All your runs | It opens the list that the chart is drawn from |
| Back to the book, Contents, All lessons, Previous quote | Run log, on the Text row | They act on the text |
| A quote's favorite and stars; the source | Run log, on the Text row | The marks and the credit stand with the text they are about |
| Share this test | Run log, on the Text row | It shares the setup the row names |
| Tags | Run log, a row of its own | A tag is a note on the run's record |
| Edit this card | Run log, its last row, as Arrange this card | At the foot of Details it would be a ninth control in the first screen, and calm allows eight at most |
| Send feedback; Leave a review | Off the card | Neither is about the run. Both stay in the menu, as Feedback and Contact |
| Notes (lines that did not fit on the card's face) | Run log | Unchanged |

What is left is a section with a purpose: **the record of the run.** Four rows, each already kept and none shown in Details today.

- **Text:** what was typed, with its credit, its marks, and the way back to it.
- **Setup:** the keyboard and the rules the run was typed under.
- **Typed:** the date and time, and the exact time.
- **Tags.**

**Tags made quick.** A person's own most used tags are buttons in the row, pressed or not, each with the count of runs it has gathered ("morning, 14 runs"). More tags opens the list with the field that makes a new one. Under a pressed tag, one line says what it has gathered ("With morning: usual 73.10") with a press that opens those runs in Stats, which can already be filtered by a tag. A tag's buttons are the one place a row of short buttons is right: a tag is chosen by its name, and a list would hide the names.

**Recommended: keep a last section, as Run log.** The other course, no last section, was weighed: the tags would have to stand on the card's face, where the owner has asked for less, and the setup and the date would still be shown nowhere. A run looked at again from Stats, weeks later, most needs exactly this record.

### RS7, for its builder

Agreed with the builder on December 23, 2026, so that nothing in RS7 is guessed:

- **Against your record** keeps what it draws today; RS4 redraws it. RS7 changes its name, adds All your runs, and leaves the section out until there are three runs of the test. The late lines about other typists still go there, so with accounts it can hold those alone.
- **Setup** in Run log names the keyboard, then only the rules and modifiers that differ from the standard test. Punctuation and numbers are always said where the test has those switches (a words test or a timed one) and never elsewhere. The language or the word list is on the Text row.
- **Tags** as buttons: the person's three most used, counted across the fixed tags and their own, then More tags. A tag already on this run always shows, pressed. A person with no tagged run sees Add a tag, as today.
- **The nearest task**, when nothing moved: among today's and this week's, the unmet task with some progress and the least left by share of its whole. If none has progress, the first unmet task of today's. The year's and the season's missions are left out. Its press shows only where the engine gives a finish link.
- **Stored lists:** `sections:8` is written from now on. A list marked `sections:7`, or with no mark, reads "missions" as it always has, so nobody's hidden parts change. `pref-cardSection-missions` leaves `ALIASES` in `settings-page.js`, since it is a real switch again.
- **The icons** are on `task/icon-results`, which RS7 brings in first.
- check-practice-followups pins the buttons that leave the card, and changes in the same commit.

### RS7 and the ceilings

| | What a visitor gets | Files, mostly | Gates it touches |
|---|---|---|---|
| RS7 | Eight sections under their new names: Missions on its own, Run log in place of This run, each button beside what it acts on. | the files listed under Names; `util/results-missions.js`; `marks-ui.js`; `practice-boot.js` | every gate listed under Names; calm; anchors; voice; changelog |

Missions adds one row to opened Details, and calm holds the controls in its first screen at 7 (6 at 1440 px with accounts). A new visitor has no comparison yet, so with decision 5 taken as recommended the count stays at seven rows. calm must measure it; if it reads 8, or 7 where 6 is allowed, the owner is asked for that one more.

### Decisions added

9. **The names:** set 1, 2, or 3. Recommended: 2.
10. **Missions when none moved:** the nearest task, or no section. Recommended: the nearest task.
11. **The last section:** Run log as drawn, or no last section. Recommended: Run log.
12. **Send feedback and Leave a review leave the card.** Recommended: yes.
13. **A note on a run,** typed in Run log and read in Stats. It would be new storage on every kept run. Recommended: not now; tags do this work. The owner said yes.
14. **Icons on the card's section headings.** Recommended: none; in Settings and Search only, if at all. The owner said yes.

### The owner's answers

December 23, 2026, word for word: "results card- yes", to the first release; then "for results card: yes do 13. / 14. yes build icons", to the question whether the card should take the second set of names, with Missions and Run log as drawn and one more control if needed.

The coordinating session read that as follows, and told the owner so:

- **Decisions 1 to 12 stand as recommended.** Our own chart; Chart stays closed; the Show list; a line's switch leaves the layout alone; Compared is left out before three runs; a missing best run is left out of the list; no Copy button; no accuracy line; the second set of names; the nearest task when no mission moved; Run log; feedback and review leave the card.
- **Decision 13 is yes:** a note typed on a run. It overturns the recommendation, and the next part draws it.
- **Decision 14 is yes:** icons beside the eight headings. It overturns the recommendation, and Icons, above, is written to it.
- **One more control** in opened Details is allowed if calm measures it: 8 where 7 is the ceiling.

Only RS1 is approved for building. RS7 and RS8 follow when the owner has seen these drawings.

### A note on a run

A person may write a few words on any run: what they changed, how it felt, what to try next. It is written in Run log and read again where the run is opened in Stats.

**Drawn** on the boards in three states, and in Stats:

- **Empty:** a field of two lines under its label, Note, with "280 characters left" under it. No placeholder and no sentence of help.
- **Being typed:** the field grows with the text, so nothing scrolls inside it until it is far longer than a note should be; the count falls.
- **Saved:** the word Saved, at the right under the field, spoken politely to a screen reader. The note saves when the field is left, and a little over a second after the last key. There is no Save button. Emptying the field removes the note.
- **In Stats:** a run with a note wears the word Note at the end of its row in History. Opened, the row shows the note in the same field, above the run's chart, and it can be changed there. History's filters gain With a note.

**Its rules:**

- Plain text. No markup, no link is made from it, and it is always written to the page as text, never as HTML.
- At most 280 characters, counted as the field counts them. Line breaks are kept. It wraps and is never cut off, on the card and in Stats; in History's closed row it is not shown at all, only its mark, so no row needs an ellipsis.
- **Private to its writer.** It is never on a public profile, in a shared link or a shared picture, on a board, in a duel or a race, or in what a camp, a class, or a family sees of a member. The word filter does not read it: it is the person's own text, shown only to them.
- **A key typed in the note is the note's own.** Enter makes a new line, and neither it nor Tab, Space, Escape, or any letter starts, repeats, or leaves a test while the field has the focus. The card's keys already stand aside for a field (`practice-boot.js`, the check for `input, textarea`); a gate holds it for this one. After Escape the focus stays in the field; Tab moves on as it does anywhere.
- In a child's place on a shared computer the field is not drawn. This is a new decision, 15, and the recommendation: that place is kept free of anything typed and kept, and a rule for it is the owner's to make.

**Kept:** on the run's own record in the profile's history, beside its tags and in their pattern: `note`, a string, and `noteAt`, the time it was last changed. A run with no note has neither.

- **Size.** A note adds its own length and about 45 characters for its two names and its time. If every one of 1,000 kept runs had a full note, that is 325,000 characters: about 325 KB in a saved profile, and twice that where a browser stores text as two bytes a character. Likely use is far less: a note of 60 characters on one run in twenty is about 5 KB. The account service takes a saved profile of up to 8 MB. The builder measures the heavy profile (`scripts/lib/heavy-profile.mjs`) with every note full, in the browser's store and as sent, before the limit of 280 is final; if it crowds either, the limit falls to 140.
- **Sync.** As tags do (`sync/merge.js`): the later `noteAt` wins, on each run by itself. A note emptied on one device is kept as an empty note with its time until the merge has carried it, so it does not come back from another device.
- **Export.** It is part of the run's record, so it is in the exported data and comes back on import. It is in no shared file.
- **Deletion.** It is deleted with its run, and with the history, the profile, or the account. It is not kept anywhere else: not in the replay store, and not in the service's table of posted runs.
- **The privacy page** gains one sentence where it lists what a run keeps: "A note you write on a run is kept with that run, here in your browser{% if site.accounts.enabled %}, and with your saved history when you are signed in{% endif %}. Nobody else is shown it." The builder fits it to the page's own wording, in both builds.

**RS8** is its release, after RS7, since it stands in Run log.

| | What a visitor gets | Files, mostly | Gates it touches |
|---|---|---|---|
| RS8 | A note on a run, written in Run log and read in Stats. | `personal.js` (beside the tags' writer), `engine/session-recorder.js`, `sync/merge.js`, `marks-ui.js`, `practice-boot.js`, `stats/history.js`, `stats-boot.js`, the privacy page, the guide's `tags-pins-and-favorites.md` and `run-history.md` | a new gate, check-run-note; results-details, stats-history, results-guard, sync's gates, screen-reader, calm, voice, changelog, anchors |

**What check-run-note must hold:** the three states; 280 and no more, with a paste longer than that; text with angle brackets, an ampersand, and a right-to-left sentence is shown as typed; every key named above typed in the field leaves the card as it was; the note is in the profile, in the export, and after an import; two devices merge by the later time, and an emptied note stays empty; deleting the run removes it; and the note's text is in none of these: a shared link, a shared picture, the public profile's answer, a posted run, a duel's or a race's messages, and what a camp, a class, or a family is sent. It also holds that a child's place draws no field.

**Untried:** a note of 280 characters of a wide script on a 320 px phone; dictation and an input method that composes (the save must wait for the composition to end); and the on-screen keyboard covering the field on a phone, where the card must scroll the field into view.

## 9. RS1, for its builder

The owner approved RS1 on December 23, 2026: "results card- yes", to the question "may the first release be built while the new names and sections are drawn? It gives the chart section our own chart, a list to turn lines on or off, and a table." Only RS1 is approved. This section is what its builder would otherwise have to guess. Where it and the model disagree, this section holds.

### What RS1 is, and is not

**In:** the Chart section drawn by a shared module; a Show list with a switch for each of its three lines; a Table button; the readout under the chart; the lines' choices kept apart from the layout; d3 no longer fetched by the practice page or a shared run's page.

**Not in, though the model has them:** the strip and every way of looking closer, Seconds or Words, Compare, the level line of the usual (RS2 and RS3). Compared with you, Words, Coaching, Missions, the names, and Run log are other releases. No section's name changes in RS1.

RS1 changes no figure. The line of figures under the chart, the spoken summary, the smoothing, the crosses' rule (`crossesOf`), the labels' rule (`tickSeconds`, `MOST_TICKS`), and "no chart under five seconds" stay exactly as release 683 left them.

### The two modules

`src/assets/js/viz/chart.js`, from `notes/boards/results-sections/chart.js`, which is ours and may be taken as the start:

```
createChart(host, {
  id,            // "run": the name its choices are kept under
  label,         // the slider's name: "Speed per second", as today
  summary,       // the hidden sentence, as chartLabel() writes it today
  xs,            // one entry for each place: the seconds 1..n
  tickX(x),      // a label along the foot: "10s", as secondsLabel() writes
  sayX(x),       // the start of a reading: "12s"
  ticks,         // the places that take a label, from tickSeconds()
  unit,          // the person's unit, for the readout and the table
  say(v),        // a figure in that unit, with the person's decimals
  fromZero,      // false to fit the scale to the run, as today
  series: [{ id, name, short, kind, ys }],
                 // kind is "line", "raw" or "marks"; `short` is the word
                 // in the readout ("wpm", "raw")
  marksAt,       // for "marks": the places that take a cross, and the
                 // height of each, from crossesOf()
  from,          // the first place the speed line is drawn from
  choices,       // { off: [ids], table: false, sort } as read from the profile
  onChoice(next) // told each change, to be saved
}) -> { el, setAt(i), redraw(), destroy() }
```

`src/assets/js/util/data-table.js`, from the model's `table.js`: `dataTable(host, { caption, columns, rows, sort, fold, onSort })`, as its header comment says. It knows nothing of charts, so Words and Coaching can take it in RS5.

The chart module imports nothing from `stats/` or `engine/`; its caller hands it figures already in the person's unit. That is what lets a race, a duel, and Stats take it later. `createChart` leaves `views`, `compare`, `refs`, and the strip for RS2 and RS3 to add; do not build them now, and do not shape the interface so that they cannot be added.

`stats/run-detail.js` keeps `mountRunDetail(host, input)` and every input it takes, so its three callers (`practice-boot.js`, `share-boot.js`, `stats-boot.js`) change only where they pass the kept choices. Its `drawChart`, `wireReadout`, `linear`, and `niceTicks` go; `loadD3` is no longer imported there; `input.d3` is ignored. `crossesOf`, `MOST_TICKS`, and `tickSeconds` are still exported from it, since gates import them.

### The markup the gates read

Seven gates and `lib/results-card/parts.mjs` read the chart by these names. Keep them, and RS1's change to those gates is small:

- `.run-detail__figure[data-run-chart]`, and inside it `.run-detail__chart` with `tabindex="0"`, `role="slider"`, `aria-label`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext`, `aria-describedby` the hidden summary, and `data-axis-min`.
- `.run-chart__wpm`, `.run-chart__raw`, `.run-chart__err`, `.run-chart__cursor`, `.chart__axis`, `.chart__tick`.
- `.run-detail__readout`: it moves from the chart's corner to a line under the chart, and keeps its class and its words.
- `.run-detail__legend` and its three `.run-detail__key` entries stay as the key under the chart. They are not buttons.
- The heights `short`, `medium`, and `tall` in `results-card.css` act on `.run-detail__chart` and go on working.

### The exact words and keys

| Where | Words |
|---|---|
| The pop-up button | Show |
| Its three switches | Speed, Raw speed, Mistakes. Each wears its line's own stroke. |
| The table's button | Table. It is pressed (`aria-pressed`) while the table shows. |
| The table's caption | "This run, second by second, in wpm", with the person's unit |
| Its columns | Time, Speed, Raw speed, Mistakes. A column whose line is off is left out. |
| Its fold | "All 95 rows", with the count |
| A reading | "12s: 58 wpm, 62 raw, 1 wrong key", as today, and the same as the slider's spoken value |
| At rest, under the chart | nothing. The model's sentence of help is not built; the chart's i keeps what it says today. |
| The summary | as today: "Speed over 48 seconds: finished at 121.02 wpm, fastest second 216.00 raw, 9 wrong keys." |

The last line left on cannot be turned off: its switch is `aria-disabled`, and a press does nothing. A chart is never empty.

| Key, on the chart | Does |
|---|---|
| Right or Up; Left or Down | the next and the last second, as today |
| Page Up, Page Down | ten seconds on, ten back |
| Home, End | the first and the last second |
| Escape | clears the reading, and is claimed only when there is one, as today |

Plus, minus, and 0 are RS2's. In the Show list: Enter or Space turns a switch, Up and Down move, Escape closes and returns focus to Show, and a press outside closes. In the table: a header is a button, Enter or Space sorts, and focus stays on it.

A finger dragged along the chart reads it and the page still scrolls up and down (`touch-action: pan-y`, as today). A mouse reads as it moves; in RS1 a drag does nothing more.

### What is kept in the profile

One new preference, `charts`, an object keyed by a chart's id:

```
preferences.charts = { run: { off: ["raw"], table: true, sort: { by: "speed", dir: "desc" } } }
```

Each part is left out when it is the default (every line on, the chart shown, sorted by time), and `charts` itself when it is empty. It syncs and goes into the settings file like any setting; it is not added to `LEAVE_OUT_OF_FILE`. Read it tolerantly: an unknown id, line, or column is dropped.

**How a stored layout reads after the change:**

- `cardChart.smooth` and `cardChart.height` stay where they are, part of the custom layout, read and written as today.
- The three lines are read from `charts.run.off` once it exists. While it does not, a person whose card is Custom and whose `cardChart` turns a line off starts with that line off, so nothing they chose is lost. A preset's lines were always all on.
- `writeCardChart("speed" | "raw" | "errors", on)` writes `charts.run.off` and no longer calls `editCardLayout`, so turning a line off does not make the card Custom (decision 4, taken as recommended; if the owner says no, this one function keeps its old body). The three switches in Settings (`pref-cardChartSpeed`, `pref-cardChartRaw`, `pref-cardChartErrors`) read and write through it, by the same ids, so Search and the command line follow.
- `cardChart`'s own three line values are left as stored and never deleted: an older version of the site on another device still reads them.
- The editor's preview in Settings draws the same chart from the same choices.
- `cardWriter`'s undo puts `charts` back too: add it to `CARD_KEYS`.

### What each check must hold

A new gate, `scripts/check-chart.mjs`, with its npm script `chart`, added to `docs/gates.md` and to release-check's lists. It runs on the served build at 320, 390, and 1440 px:

- **A.** The figures: for three fixed keystroke logs (a clean run of ten words, a run of 100 words with mistakes, a timed run of 60 seconds), each point of each line, each cross, and each label equals what `analyseRun`, `crossesOf`, and `tickSeconds` give.
- **B.** Words: the summary, and the reading at the first, a middle, and the last second, equal today's strings, in wpm and in one other unit.
- **C.** Keys: every key in the table above, and that Escape is not claimed with no reading.
- **D.** Show: each switch hides its line, its key, and its column; the last one cannot be turned off; the choice is in the profile after a reload and in an exported settings file; the card's layout is still Standard after it.
- **E.** A stored Custom layout with `cardChart.raw` false and no `charts` draws no raw line; after one press on the chart, `charts.run` holds the choice and `cardChart` is as it was.
- **F.** The table: one row for each second, each cell equal to the chart's point, a caption, `aria-sort` on the sorted column alone, focus on the header after a sort, the fold and its count.
- **G.** Nothing cut: no label overlaps another or leaves the chart's box; no text under 12 px as drawn; the bar's controls on one line at 390 px, each 44 px.
- **H.** Both themes, and one built theme with a colored accent: each line and the crosses reach 3:1 against the chart's ground, and no line is told from another by color alone.
- **I.** No request for `/assets/vendor/d3` from the practice page with Chart open, nor from a shared run's page.
- **J.** Print: the chart prints, and Show and Table do not.

Gates that change with it, each in the same commit as what it pins: check-results-details (E: the readout's place, the Show list), check-results-settings and check-results-layout (the three switches no longer make Custom), check-results-card and `lib/results-card/parts.mjs`, check-stats-history (a history row's chart), check-speed-units, check-look-extras, check-custom-lengths, check-screen-reader, check-tooltips, and calm. Run with them: typing-perf (the practice page), share-replay, voice, changelog, anchors, public-clean. calm's ceilings for the results page must hold as they stand; RS1 has no leave to raise one.

The release needs its What's new entry and its CHANGELOG entry. For a visitor: "New: the chart after a test has a Show list for its lines, and a table of the same figures." and "Better: the chart opens without fetching a library." are the substance; the builder writes them in the voice.

### Still untried

The model proved the drawing, the keys, and the sizes. It did not prove these, and RS1 must:

- **A screen reader, by hand.** The slider's speech is today's and is known to work; the Show list (a menu of switches) and the sortable table are new. Add both to `notes/screen-reader-hand-tests.md` and say on the progress page that they wait for a hand test.
- **Right-to-left text.** RS1's chart runs by the second, left to right, in every language, as today. What must be checked is that an Arabic or Hebrew test's card still lays the bar, the readout, and the table out correctly in a right-to-left page.
- **The person's own themes** from the theme builder, and forced colors on Windows.
- **A long run.** An endurance run of an hour is 3,600 places. The model draws every point. Draw one point for each pixel of width when there are more, keeping each stretch's lowest and highest, and time it at four times slower.
- **A history row in Stats** and **a shared run's page**, which mount the same chart with other inputs: `slots` absent, `d3: false`, another reader's unit.
- **The editor's preview in Settings**, at half size on a phone.
- **Touch tooltips.** The chart carries `data-tip="Speed per second"` today; see that the new bar's buttons do not gain tips they do not need.

## 10. How this plan was checked

- Every statement in section 1 was read from the code or seen in the build; the sizes and times in section 2 were measured as described there, and the two estimates are marked.
- The model was opened at 390 and 1440 px in both themes, and its states photographed for the boards: at rest, a stretch in view, the Show list, the table, and a comparison.
- Not checked: the model has not been through a screen reader by hand, has no pinch, and reads left to right only. Those are RS1's and RS2's work, and check-chart's.
