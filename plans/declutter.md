# The declutter, with the tooltip rule and the card rules

Approved by the owner on December 9, 2026, from the declutter board (typing and You areas) and the audit of the rest of the site.

The rules: the tooltip rule (a tooltip holds detail a person may want, never something they need to act; it opens by hover, focus and tap; screen readers read it; each page keeps at most one short line of explanation visible) and the card rules of December 9 (never repeat a fact within a card or row; no status sentence where a mark says it, with the words kept for screen readers; counts as "4/15"; names and labels on one line at 390 px, shortened, never cut; detail in tooltips).

The owner's answers:
- Game tiles: the hook line becomes a tooltip on hover and focus on a computer and is cut on a phone; each game's page explains the game; "Not played yet" leaves every tile.
- Mission names are shortened in the mission data, so every list shows the short names; the full wording moves into the tooltip.
- An empty Stats report is hidden until it has data; Pay and Service keep one short line.
- All twelve of the board's recommendations are accepted (owner, December 9: "I accept all recommendations regarding the declutter board"): an info button where a section lost a sentence and a tip on the row for a figure's detail, never both; Settings selects at the right on one line; screen readers hear short counts in full, checked by a gate; both builds audited before any words change.
- Build in two releases: the typing and You areas first (the Achievements page is left to the achievement families release), then the Library, Learn and the rest from the second audit's 73 findings. Each lowers the calm ceilings.

The audits: the typing and You areas follow; the rest of the site follows that.

# Declutter audit: the typing area and the You area

Built from current main (release 350, `af4e7ef65`), accounts-on build, at 390 px, as a new visitor (the You pages and Stats also with 28 seeded runs). "Helper text" means every visible sentence that is not a heading, label, button, value or literature. The fresh visitor sees a nearly empty site, so the real count for a long-time user is a little higher.

Verdicts follow the tooltip rule and the owner's rules of December 9: keep (the page's one short line), tooltip (detail a person may want, in a tooltip or the page's info box), cut (repeats a label or mark, a status a mark already shows, or empty-state talk). Flag columns come from a script and are approximate: repeats = a label that restates its heading, a sub that restates its label, or a sentence shown twice; two-line = a row or text that wraps to two lines at 390 px (a row with a deliberate second line counts); counts = "N of M" that the owner wants as "N/M"; status = "not done", "nothing yet" and the like.

## Typing test

`/practice/?mode=words&words=10`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

## Typing: setup sheet

`/practice/?mode=words&words=10`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

## Typing: Options > Test rules

`/practice/?mode=words&words=10`. Helper lines before: **4**; after: **0** (3 to tooltips, 1 cut). Flags: repeats 0, two-line rows 3, "N of M" counts 0, status sentences 0.

| Line | Source | Verdict | Why |
|---|---|---|---|
| Turn on an assist under Customize. | src/_includes/partials/practice/shell/test-rules.njk | tooltip | on the sheet's info button |
| No assists, at Normal difficulty. | src/assets/js/engine/test-rules.js | cut | status the selected radio already shows |
| Each level keeps its own personal bests. | src/assets/js/util/settings-copy.js, src/_includes/partials/practice/shell/test-rules.njk | tooltip | on the sheet's info button |
| Customize opens Settings at Typing test, where each rule lives. | src/_includes/partials/practice/shell/test-rules.njk | tooltip | merged into the same tip; the row says Customize and has a chevron |

Two-line examples: `Assisted Turn on an assist under Customize.`; `No assists, at Normal difficulty. Each level keeps its own personal be`; `Customize opens Settings at Typing test, where each rule lives.`

## Typing: Options > Modifiers

`/practice/?mode=words&words=10`. Helper lines before: **2**; after: **1** (0 to tooltips, 1 cut). Flags: repeats 0, two-line rows 1, "N of M" counts 0, status sentences 0.

| Line | Source | Verdict | Why |
|---|---|---|---|
| No modifiers are on. | src/assets/js/pages/mods-picker.js, src/_includes/partials/mods-picker.njk | cut | status; the empty chip row says it |
| A run with a modifier on is labeled with it and sets no personal best. | src/assets/js/engine/modifiers.js | keep | the sheet's one line: it affects records |

Two-line examples: `A run with a modifier on is labeled with it and sets no personal best.`

## Typing: results card

`/practice/?mode=words&words=10`. Helper lines before: **3**; after: **1** (1 to tooltips, 1 cut). Flags: repeats 0, two-line rows 1, "N of M" counts 0, status sentences 0.

| Line | Source | Verdict | Why |
|---|---|---|---|
| 10 words · English 1k · flagged | built from data or script | keep | the card's one line: what was typed |
| An account keeps them on every device. It is free, with no password. | src/assets/js/social/account-invite.js | tooltip | on the card's heading; the heading and buttons already say it |
| Make it yours: pick a character and bandana | built from data or script | cut | an invitation; the picture lives in You and Depot |

Two-line examples: `An account keeps them on every device. It is free, with no password.`

## Typing: results Details

`/practice/?mode=words&words=10`. Helper lines before: **1**; after: **1** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 0, status sentences 0.

| Line | Source | Verdict | Why |
|---|---|---|---|
| 10 words · English 1k · flagged | built from data or script | keep | the card's one line: what was typed |

## Practice hub

`/menu/practice/`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 18, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

Two-line examples: `Start typing`; `Today’s quote`; `Your texts`; `Every mode`; `911 dispatcher`

## Play hub

`/menu/play/`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 8, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

Two-line examples: `Catch the Word`; `Star Shooter`; `Typing Race`; `Boss Battle`; `Skyline Guard`

## Games

`/games/`. Helper lines before: **8**; after: **0** (8 to tooltips, 0 cut). Flags: repeats 0, two-line rows 15, "N of M" counts 0, status sentences 0.

| Line | Source | Verdict | Why |
|---|---|---|---|
| A short sentence arrives in cipher. Type it, and each letter you find shows in every place it stands. | src/_data/games.js, src/changelog/release-167.md | tooltip | on the tile's title for hover and focus; no tap tooltip on a link, so cut on a phone (open question 3) |
| Words fall from the top. Type each one before it lands. | src/_data/games.js | tooltip | on the tile's title for hover and focus; no tap tooltip on a link, so cut on a phone (open question 3) |
| Race a ghost that types at a speed you choose. | src/_data/games.js, src/practice/race.njk | tooltip | on the tile's title for hover and focus; no tap tooltip on a link, so cut on a phone (open question 3) |
| Five bosses, each tougher than the last. Type their words before they strike. | src/_data/games.js | tooltip | on the tile's title for hover and focus; no tap tooltip on a link, so cut on a phone (open question 3) |
| Fragments full of punctuation fall faster and faster. Type each one exactly. | src/assets/js/games/storm.js, src/_data/games.js | tooltip | on the tile's title for hover and focus; no tap tooltip on a link, so cut on a phone (open question 3) |
| Words drift in from every side as asteroids. Type one to shoot it down before it hits your ship. | src/_data/games.js, src/changelog/release-110.md | tooltip | on the tile's title for hover and focus; no tap tooltip on a link, so cut on a phone (open question 3) |
| Nine holes, each a proverb or a quote. Par is its length, and every Backspace is a stroke over. | src/_data/games.js, src/practice/typing-golf.njk | tooltip | on the tile's title for hover and focus; no tap tooltip on a link, so cut on a phone (open question 3) |
| Words fall toward six cities. Type one to fire a missile that bursts it in the sky. | src/_data/games.js, src/practice/skyline-guard.njk | tooltip | on the tile's title for hover and focus; no tap tooltip on a link, so cut on a phone (open question 3) |

Two-line examples: `A short sentence arrives in cipher. Type it, and each letter you find `; `Words fall from the top. Type each one before it lands.`; `Race a ghost that types at a speed you choose.`; `40 wpm`; `60 wpm`

## Game: Skyline Guard

`/practice/skyline-guard/`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

## Game: Race

`/practice/race/`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

## Game: Storm

`/practice/storm/`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

## Game: Boss Battle

`/practice/boss/`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

## Game: Star Shooter

`/practice/star-shooter/`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

## Game: Ciphers

`/practice/ciphers/`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

## Game: Typing Golf

`/practice/typing-golf/`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

## Game: Catch the Word

`/practice/game/`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

## You

`/menu/you/`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 10, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

Two-line examples: `The Assembly Suggest and vote`; `Personal bests`; `Share my progress`; `Your collections`; `Highlights and notes`

## Stats (hub)

`/stats/`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

## Stats: progress

`/stats/#progress`. Helper lines before: **16**; after: **1** (9 to tooltips, 6 cut). Flags: repeats 6, two-line rows 21, "N of M" counts 7, status sentences 1.

| Line | Source | Verdict | Why |
|---|---|---|---|
| This month your runs average 63.00 wpm at 96.0% accuracy. | src/assets/js/stats/now-view.js | cut | repeats the tiles beneath it |
| No runs last month. | src/assets/js/pages/stats-boot.js | cut | status line; the value beside it already reads 0 or none |
| Last month: none. | built from data or script | cut | status line; the value beside it already reads 0 or none |
| Last month: 0. | src/assets/js/pages/stats-boot.js | cut | status line; the value beside it already reads 0 or none |
| Last 18 runs. | built from data or script | cut | repeats the section's own 'Last 18 runs' at the right of the heading |
| 20.0 over all runs kept. | built from data or script | tooltip | on the row |
| On faster runs. 96.0% on slower ones. | src/assets/js/pages/stats-boot.js | tooltip | on the row |
| Needs 20 mistakes. | built from data or script | tooltip | on the row |
| Your level shows after a few runs of 30 seconds or more. Each one measures how fast and how accurately you press each key. | src/assets/js/stats/skill-view.js | tooltip | on the Level card |
| 23 days left, through December 31. | built from data or script | tooltip | on the row; the value shows the count as 0/3 |
| Next tier: 100,000 words. 0 of 3 reached. | src/assets/js/pages/stats-boot.js | tooltip | on the row; the value shows the count as 0/3 |
| Next tier: 25 hours. 0 of 3 reached. | src/assets/js/pages/stats-boot.js | tooltip | on the row; the value shows the count as 0/3 |
| Next tier: 100 days. 0 of 3 reached. | src/assets/js/pages/stats-boot.js | tooltip | on the row; the value shows the count as 0/3 |
| No service points: the timing was not a person's typing. | src/assets/js/engine/service.js | tooltip | on the row |
| 3,600 service points to the next milestone (+20 coins). | built from data or script | keep | Progress's one line: a goal with a bar |
| Finish a lesson, and its speed and accuracy appear here. | src/stats.njk | cut | empty report: hide the section until it has something |

Repeats: `label "set a daily goal" restates heading "daily goal"`; `label "accuracy at speed on faster runs. 96.0% on slower ones." restates heading "accuracy"`; `label "missions done" restates heading "missions"`; `label "longest run of daily missions" restates heading "missions"`; `label "service board" restates heading "service"`; `"No runs last month." shown 2 times`

Two-line examples: `This month your runs average 63.00 wpm at 96.0% accuracy.`; `Average speed No runs last month.`; `Average accuracy No runs last month.`; `Time typed Last month: none.`; `Words typed Last month: 0.`

## Stats: endurance-report

`/stats/#endurance-report`. Helper lines before: **1**; after: **0** (0 to tooltips, 1 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 0, status sentences 1.

| Line | Source | Verdict | Why |
|---|---|---|---|
| No long runs in this time. | src/stats.njk | cut | empty report: hide the section until it has something |

## Stats: training-report

`/stats/#training-report`. Helper lines before: **1**; after: **0** (0 to tooltips, 1 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 0, status sentences 1.

| Line | Source | Verdict | Why |
|---|---|---|---|
| No Training lessons yet. | src/assets/js/stats/training-view.js, src/stats.njk | cut | empty report: hide the section until it has something |

## Stats: habits

`/stats/#habits`. Helper lines before: **3**; after: **1** (2 to tooltips, 0 cut). Flags: repeats 0, two-line rows 2, "N of M" counts 0, status sentences 1.

| Line | Source | Verdict | Why |
|---|---|---|---|
| No clear fastest hour yet. An hour needs 10 runs and a clear lead over the next. | src/assets/js/stats/reports-paint.js | tooltip | status cut; the rule (10 runs and a clear lead) goes in a tooltip |
| Fastest on Monday: 63.00 wpm. | built from data or script | keep | Habits' one line: the finding |
| Your speed rises through a sitting, to your third run. | src/assets/js/stats/reports-view.js | tooltip | on the chart heading |

Two-line examples: `No clear fastest hour yet. An hour needs 10 runs and a clear lead over`; `Your speed rises through a sitting, to your third run.`

## Stats: by-kind

`/stats/#by-kind`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 2, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

Two-line examples: `Word lists 12 runs`; `Quotes 6 runs`

## Stats: keys-and-fingers

`/stats/#keys-and-fingers`. Helper lines before: **2**; after: **0** (1 to tooltips, 1 cut). Flags: repeats 0, two-line rows 8, "N of M" counts 0, status sentences 1.

| Line | Source | Verdict | Why |
|---|---|---|---|
| 125 keystrokes across 18 keys with enough samples to score. | built from data or script | tooltip | on the heading |
| Untyped. No errors yet. | built from data or script | cut | status; the key's color says it |

Two-line examples: `138 keystrokes across 19 keys with enough samples to score.`; `Average key: 341.91 wpm, all time`; `1 v 319.49 wpm , 5 samples, 0.0% errors, 38 ms on average`; `2 s 323.93 wpm , 12 samples, 0.0% errors, 37 ms on average`; `3 p 334.82 wpm , 5 samples, 0.0% errors, 36 ms on average`

## Stats: errors

`/stats/#errors`. Helper lines before: **5**; after: **1** (3 to tooltips, 1 cut). Flags: repeats 0, two-line rows 10, "N of M" counts 0, status sentences 0.

| Line | Source | Verdict | Why |
|---|---|---|---|
| A key beside the right one | src/assets/js/stats/reports-view.js | tooltip | on the kind's row; the name is enough on one line |
| Two letters in the wrong order | src/assets/js/stats/reports-view.js | tooltip | on the kind's row; the name is enough on one line |
| From 18 runs, 54 wrong keys. Runs typed before this report began kept no wrong keys. | built from data or script | tooltip | on the heading; the range chip already says the span |
| You make more errors in the second half of a run. | src/assets/js/stats/reports-paint.js | keep | Errors' one line: the finding |
| As in the first half. | src/assets/js/stats/reports-paint.js | cut | repeats the two figures above it |

Two-line examples: `Next key A key beside the right one 67%`; `Next key A key beside the right one`; `Missed key A letter left out`; `Extra key A letter added`; `Swapped letters Two letters in the wrong order`

## Stats: letters-and-words

`/stats/#letters-and-words`. Helper lines before: **1**; after: **0** (0 to tooltips, 1 cut). Flags: repeats 1, two-line rows 9, "N of M" counts 0, status sentences 1.

| Line | Source | Verdict | Why |
|---|---|---|---|
| No missed words yet. Finish a test, and any word you get wrong will appear here. | src/assets/js/pages/stats-boot.js | cut | empty report: hide the section, or one short line (open question 4) |

Repeats: `"3 presses, 0.0% errors" shown 4 times`

Two-line examples: `No missed words yet. Finish a test, and any word you get wrong will ap`; `Last 100 presses of each`; `st 3 presses, 0.0% errors`; `ed 5 presses, 0.0% errors`; `353.54 wpm`

## Stats: runs-and-bests

`/stats/#runs-and-bests`. Helper lines before: **3**; after: **1** (1 to tooltips, 1 cut). Flags: repeats 0, two-line rows 23, "N of M" counts 0, status sentences 1.

| Line | Source | Verdict | Why |
|---|---|---|---|
| No personal bests yet. Type a test of 15 seconds or 10 words or more to its end, without a pause, and its best appears here. | src/assets/js/pages/stats-boot.js | cut | empty report: hide the section, or one short line (open question 4) |
| 18 runs · 0 characters typed · under a minute in all. | built from data or script | keep | a total, not a helper |
| Runs flagged as faster than a person types are not counted here. | src/stats.njk | tooltip | on the Totals heading |

Two-line examples: `12/8/2026 09:10 PM`; `– Needs two finished words`; `not kept`; `30 s`; `12/8/2026 09:05 PM`

## Stats: library-stats

`/stats/#library-stats`. Helper lines before: **1**; after: **0** (0 to tooltips, 1 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 0, status sentences 0.

| Line | Source | Verdict | Why |
|---|---|---|---|
| Nothing typed to its end in this time. | src/assets/js/stats/reports-paint.js, src/stats.njk | cut | empty report: hide the section until it has something |

## Stats: by-work

`/stats/#by-work`. Helper lines before: **1**; after: **0** (0 to tooltips, 1 cut). Flags: repeats 0, two-line rows 1, "N of M" counts 0, status sentences 0.

| Line | Source | Verdict | Why |
|---|---|---|---|
| Nothing typed from the library yet. Each book, story, poem or quote you type is listed here, with your speed, accuracy and time. | src/stats.njk | cut | empty report: hide the section, or one short line (open question 4) |

Two-line examples: `Nothing typed from the library yet. Each book, story, poem or quote yo`

## Stats: games

`/stats/#games`. Helper lines before: **2**; after: **0** (0 to tooltips, 2 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 0, status sentences 0.

| Line | Source | Verdict | Why |
|---|---|---|---|
| No games yet. Play one from the | src/assets/js/stats/games-view.js | cut | empty report: hide the section until it has something |
| , and its best score, rounds and wins appear here. | src/assets/js/stats/games-view.js | cut | empty report: hide the section until it has something |

## Stats: achievements

`/stats/#achievements`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 43, "N of M" counts 46, status sentences 0.

No helper text. Nothing to do.

Two-line examples: `0 of 513 earned`; `25 Twenty-five runs 18 of 25 runs`; `1k 1,000 characters typed 0 of 1,000 characters`; `20 Above water 0.00 of 20 wpm`; `First steps 0 of 3`

## Missions

`/you/missions/`. Helper lines before: **1**; after: **0** (1 to tooltips, 0 cut). Flags: repeats 4, two-line rows 23, "N of M" counts 18, status sentences 7.

| Line | Source | Verdict | Why |
|---|---|---|---|
| Earns the Fall 2026 season badge, not coins, by December 31. | built from data or script | tooltip | on the season heading |

Repeats: `label "swap mission for today" restates heading "today"`; `label "swap mission for this week" restates heading "this week"`; `label "swap mission for this month" restates heading "this month"`; `label "swap mission for this year" restates heading "this year"`

Two-line examples: `Play two rounds of Star Shooter 0 of 2 rounds`; `Play two rounds of Star Shooter`; `Type for ten minutes 0 of 10 minutes`; `Type for ten minutes`; `M Monday: not done`

## Quarters

`/you/quarters/`. Helper lines before: **1**; after: **0** (1 to tooltips, 0 cut). Flags: repeats 0, two-line rows 1, "N of M" counts 2, status sentences 4.

| Line | Source | Verdict | Why |
|---|---|---|---|
| Hut: 0 of 250 coins, ten days of practice to earn | built from data or script | tooltip | label becomes 'Hut: 0/250'; the days of practice go in a tooltip |

Two-line examples: `Hut: 0 of 250 coins, ten days of practice to earn`

## Quarters inside

`/you/quarters/#inside`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 1, status sentences 0.

No helper text. Nothing to do.

## Depot

`/you/depot/`. Helper lines before: **8**; after: **0** (8 to tooltips, 0 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 1, status sentences 1.

| Line | Source | Verdict | Why |
|---|---|---|---|
| Gear 0 of 4 worn. Press an item to try it on. | built from data or script | tooltip | 'Gear 0/4'; the how-to goes in a tooltip |
| Hats and other gear show on pictures of 96 pixels and up. Four pieces of gear at most, worn at once. | src/assets/js/pages/depot-page.js | tooltip | on a button in the section's toolbar; the section's name says what it holds |
| Face paint shows on every picture, even small ones. | src/assets/js/pages/depot-page.js | tooltip | on a button in the section's toolbar; the section's name says what it holds |
| Part of your look, not gear: these never count toward the four. | src/assets/js/pages/depot-page.js | tooltip | on a button in the section's toolbar; the section's name says what it holds |
| Behind your picture and name, at the head of the You page. | src/assets/js/pages/depot-page.js | tooltip | on a button in the section's toolbar; the section's name says what it holds |
| What your name sits on, under your picture on the You page. | src/assets/js/social/item-sheet.js, src/assets/js/pages/depot-page.js | tooltip | on a button in the section's toolbar; the section's name says what it holds |
| Your cursor in the typing test. | src/assets/js/social/item-sheet.js, src/assets/js/pages/depot-page.js | tooltip | on a button in the section's toolbar; the section's name says what it holds |
| Plays once on the results card when you set a new personal best, then holds still. It never moves if your device asks for less motion. | src/assets/js/social/item-sheet.js, src/assets/js/pages/depot-page.js | tooltip | on a button in the section's toolbar; the section's name says what it holds |

## Pay

`/you/pay/`. Helper lines before: **1**; after: **1** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 1, "N of M" counts 0, status sentences 0.

| Line | Source | Verdict | Why |
|---|---|---|---|
| Every coin you earn or spend shows here. | src/you-pay.njk | keep | empty state: the page's one line |

Two-line examples: `Every coin you earn or spend shows here.`

## Service

`/you/service/`. Helper lines before: **1**; after: **1** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 1, "N of M" counts 0, status sentences 0.

| Line | Source | Verdict | Why |
|---|---|---|---|
| Every run’s service points show here. | src/you-service.njk | keep | empty state: the page's one line |

Two-line examples: `Every run’s service points show here.`

## Settings

`/settings/`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

## Settings: typing-test

`/settings/typing-test/`. Helper lines before: **1**; after: **0** (1 to tooltips, 0 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 0, status sentences 0.

| Line | Source | Verdict | Why |
|---|---|---|---|
| A test that fails is not saved. | src/assets/js/util/settings-copy.js | tooltip | on the Difficulty row |

## Settings: while-you-type

`/settings/while-you-type/`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 4, two-line rows 1, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

Repeats: `label "pace cursor style" restates heading "pace cursor"`; `label "text size" restates heading "text"`; `label "text layout" restates heading "text"`; `label "cursor style" restates heading "cursor"`

Two-line examples: `the quick brown fox jumps over the lazy dog`

## Settings: after-a-run

`/settings/after-a-run/`. Helper lines before: **1**; after: **1** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 1, status sentences 0.

| Line | Source | Verdict | Why |
|---|---|---|---|
| 8 of 16 offered on the results card. | built from data or script | keep | shown as '8/16'; a value, not a helper |

## Settings: look

`/settings/look/`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 1, two-line rows 0, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

Repeats: `label "your own theme" restates heading "theme"`

## Settings: reading

`/settings/reading/`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 2, two-line rows 1, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

Repeats: `label "text size in the reader" restates heading "the reader"`; `label "text width in the reader" restates heading "the reader"`

Two-line examples: `It was the best of times, it was the worst of times, it was the age of`

## Settings: sound

`/settings/sound/`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 3, two-line rows 0, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

Repeats: `label "sound theme" restates heading "sound"`; `label "error sound" restates heading "sound"`; `label "background sound" restates heading "sound"`

## Settings: keyboard

`/settings/keyboard/`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 11, two-line rows 0, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

Repeats: `label "keyboard layout" restates heading "keyboard"`; `label "on-screen keyboard" restates heading "keyboard"`; `label "build your keyboard" restates heading "keyboard"`; `label "keyboard size100%" restates heading "keyboard"`; `label "keyboard shape" restates heading "keyboard"`; `label "use the plain keyboard" restates heading "keyboard"`

## Settings: accessibility

`/settings/accessibility/`. Helper lines before: **1**; after: **1** (0 to tooltips, 0 cut). Flags: repeats 1, two-line rows 1, "N of M" counts 0, status sentences 0.

| Line | Source | Verdict | Why |
|---|---|---|---|
| This device has no voice for English, the language of your word list, so Spoken words says nothing in English texts. Your system's speech se | built from data or script | keep | shortened to one line: 'No English voice on this device.'; the person must know why Spoken words is silent |

Repeats: `label "turn off the one-key shortcuts" restates heading "shortcuts"`

Two-line examples: `This device has no voice for English, the language of your word list, `

## Settings: profile-and-data

`/settings/profile-and-data/`. Helper lines before: **2**; after: **1** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 0, status sentences 0.

| Line | Source | Verdict | Why |
|---|---|---|---|
| 37.9 KB used · 0.74% of ~5 MB cap | built from data or script | keep | a measurement, not a helper |
| These cannot be undone. | src/assets/js/util/settings-copy.js | keep | a warning the person needs before acting |

## Settings: account

`/settings/account/`. Helper lines before: **0**; after: **0** (0 to tooltips, 0 cut). Flags: repeats 0, two-line rows 0, "N of M" counts 0, status sentences 0.

No helper text. Nothing to do.

## Achievements list (all 513 rows)

Each row's description (`ach__desc`, for example "Type 100 paragraphs from the library.") is the thing the person scrolls to read, so these are content, not helper text. Not counted above. The group rows ("First steps 0 of 3") and the next-up rows ("18 of 25 runs") are counted under "Stats: achievements" flags: 46 "N of M" counts, 43 two-line rows.


# GuerillaType declutter audit: everything outside typing and You
Built site: /home/user/gt-declutter/_site (main), served on 8846, Chromium at 390 and 1440, light, accounts as built. Rules: R1 repeat, R2 status sentence, R3 "N/M", R4 one line at 390, R5 tooltip / one line of explanation.
Limit: /leaderboards/*, /leagues/, /most-improved/, /u/<name>, /r/, /f/, /p/, /d/, /board/ and /roadmap/ fill from the account service, which is not reachable here, so those are audited from source (marked "source").
Literature (book text, quotes, poems, idioms as text) exempt; their rows' labels are not.
Screenshots: rest-1-library-shelf.png, rest-2-similar-and-page-count.png, rest-3-myths-rows.png, rest-4-speeches-rows.png, rest-5-challenges.png, rest-6-correspondence-rows.png

## Shared by every library list (poetry, parables, idioms, myths, recipes, correspondence, speeches, stories, quotes)
Source: src/_includes/partials/corpus/list.njk (rows), src/_includes/partials/kind-front.njk (heading), src/_includes/partials/time.njk + src/_data (typeTime).
- R1: heading "Every poem / Every myth / Every idiom / Every recipe / Every letter / Every speech / Every parable" sits under the page title "Poetry" and the count "271 poems", saying nothing new. Fix: cut it (kind-front.njk `<h2 class="kind-front__all">`; keep it as a visually hidden heading for screen readers).
- R1/R5: every row ends "about 2 minutes to type" (hundreds of rows; the words "to type" restate what the row is). Fix: "2 min" (`time.type()` in the list only), full sentence "about 2 minutes to type" as tooltip.
- R1: every row carries a "Read" button as well as the title link that types it (lib-item__type). Fix: keep one button; move Read into the row's tooltip or the page's one explanation line. (Open decision for the owner, not a clear break.)
- R1/R4: parables and stories shelf: "Aesop" repeated under every card of a shelf of Aesop fables (shelf.njk). Fix: cut the author line on a shelf where the author is the same for all cards, or on the whole shelf.
- R4: shelf cards are 3-up at 390 (parables, stories, plays, shelves, library): titles wrap to 2 and 3 lines: "“The Goose That Laid the Golden Eggs”", "“The Fox and the Grapes”", "The Strange Case of Dr. Jekyll and Mr. Hyde", and authors wrap too ("Robert Louis Stevenson", "Charles Dickens"). See rest-1. Fix: make a shelf a 1-up row list at 390, or set cards two to a row and let the title wrap (title is a name: wrapping is allowed by the owner's rule, but rule 4 wants one line, so a list with a small cover is the way).
- R4: row subtitles wrap: speeches "Pericles · 432 BC · about 50 minutes to / type" (rest-4); correspondence "February 22, 1756 · / about 8 minutes to type" with an orphaned "·" on a line of its own (rest-6); poetry "William Shakespeare" wraps beside a gap. Fix: "50 min" as above; for letters drop the dot and put the year only ("1756") with the full date in the tooltip.
- R4: titles that wrap at 390: myths "Prometheus and Pandora, part 1 of 6" (rest-3), correspondence "Napoleon Bonaparte to Josephine de Beauharnais", poems "Lines Composed a Few Miles Above Tintern Abbey (excerpt)", songs "Adam Bell, Clim of the Clough, and William of Cloudesly". Titles of works are real titles; for the made-up suffixes fix as below.
- R3: myth part titles "..., part 1 of 6" (generated in scripts/import-myths.mjs line 177, `${s.title}, part ${k+1} of ${n}`). Fix: "Prometheus and Pandora 1/6". Also shortens the line so it fits at 390.
- R1: myth titles repeat the story name 6 times in a row ("Prometheus and Pandora, part 1..6"). Fix: group under one heading "Prometheus and Pandora" with rows "1/6".. (or accept after "1/6").
- Recipes: row title "(French or Percolated)" under "Beverages" is a fragment (source data: it.title, content import). Fix title in the recipes data to "Coffee (French or Percolated)". Also every recipe row repeats chapter name "Beverages" (R1): move chapter to a group heading.
- Quotes: attribution wraps to two lines ("Henry Adams · The Education of Henry Adams · 1918"). R4 applies to the label, the quote is exempt. Fix: drop the year on phones (tooltip).

## Home (/)
Clean: no findings. (Test, "Take the tour", X.)

## Library
- /library/ (src/library.njk, shelf.njk): R4 as above (3-up shelf, titles and authors wrap, rest-1). Lede "Every book in the library, to read or type." (info tooltip) fine; "1,566 books" visible once. 
- /authors/ (src/authors.njk): clean at 390; rows "1 book · 1 quote" one line. Count "704 authors" once. OK.
- Book page /library/a-christmas-carol/ (src/_includes/partials/book-reader.njk): clean above the text. "Page 1 of 18" (line 320) R3: "1/18". Chapters list rows "1. Marley's Ghost" fine.
- Story page /stories/allez/ (book-reader.njk lines 349-366): the Similar list, rest-2:
  - R1: every row says "Aleksandr I. Kuprin · 1889 · By the same author", "Ambrose Bierce · 1889 · From the same years": the reason is stated on every row, and under "By the same author" the author name is the author of the story one is on. Fix: show title and year only; move the reason (o.why) into the tooltip.
  - R4: those lines wrap to 2 lines at 390 ("By the same / author"). Gone once the reason is a tooltip.
  - "Page 1 of 6" R3 -> "1/6".
- Poetry (poetry list + feature, kind-front.njk): R1 feature "Ozymandias / Percy Bysshe Shelley, 1818" repeated below in list rows; fine. "Every poem" R1 as above.
- Idioms list: R1 "Every idiom" as above. Rows (idiom + meaning) clean.
- Dictionary (/library/dictionary/, src/library-dictionary.njk line 50): R3 "Typed 0 of 148,314" -> "0/148,314". R2 "Best speed None yet" -> "Best speed –" is a status sentence; cut the row until there is a number. Index letter rows "A | 10,067 | entries" (R1: the word "entries" on all 26 rows; label once in the heading).
- Encyclopedia (/library/encyclopedia/): same "articles" on every letter row, R1.
- Reader /read/?book=...: clean. Chapter pager text in assets/js/reader/reader.js:543 "Chapter 3 of 18" and :727 "Page 3 of 18, Chapter 1" R3 -> "3/18". Wikipedia reader line (read-boot.js:373) "Typing: page 2 of 9, 40% typed." R3, R1.
- Today (/today/, src/today.njk): each row has the kind label as well as the title ("Book / Gil Blas, Alain-René Lesage / 85 words · about 2 minutes to type") R1+R5, and 3 lines per row. R4: "On Being Found Guilty, Theobald Wolfe Tone" wraps. Fix: row = kind icon or small label + title; "85 words · about 2 minutes" into tooltip.
- Strength in Numbers (/totals/): fine.
- Songs /songs/: R4 song titles wrap ("Adam Bell, Clim of the Clough, and William of Cloudesly"): real titles, accepted. R1 duplicates "Awake, awake! thou heavy sprite" 2x are two songs sharing a first line, no fix.

## Learn
- /lessons/ (src/lessons.njk line 62): R3 "Lesson 1 of 501. Stage 1: Home row." -> "1/501" (and drop "Stage 1: Home row", it is the group heading right below: R1). R1 "501 lessons" under "The course", and again "21 lessons" under "Stage 1: Home row", and each row "Lesson 1 · Beginner · Set passage" (three labels on every row: "Lesson 1" restates the position, "Beginner" restates the stage, "Set passage" is mode). Fix: row = title + one short meta, "Set passage" in the tooltip, "Beginner" cut (stage heading says it), lesson number as "1".
- Lessons "Drills" heading with nothing under it at 390 (an empty-looking section): R1/R2 cut until it has content.
- /challenges/ (src/challenges.njk line 61, assets/js/pages/challenges-boot.js 79, 90, 144; rest-5):
  - R1: "Type on 10 days / 0 of 10 days. 23 days left, through December 31." (title says 10 days, status repeats 10 days). Fix: "0/10", with "23 days left, through December 31" in the tooltip.
  - R3: "0 of 3 tiers." AND "0 of 100,000 words" in the same row, twice stating progress (R1). Fix: show only "0/100,000 words"; tiers "0/3" as a small mark or tooltip. The trailing full stop on "0 of 3 tiers." is a status sentence (R2).
  - R1: "165 ladders · 599 challenges" summary line repeated; "Today's challenge" appears as eyebrow and again as card heading (R1).
  - R4: "Numbers, 50 numbers, 45 wpm" wraps in the big card at 390 (display type, a name) -> shorten generated name to "Numbers, 45 wpm".
- /guide/ (Field Manual): content page, long prose. "Take the tour" is three times near the top (R1: "New here? Take the tour, at the top of this page." + button). Fix: keep the button only.
- /ranks/ (src/ranks.njk): R1/R2: card "Your rank shows here after a few runs of 30 seconds or more. Start typing" is a status sentence under "Your rank" heading. Each rank row has "Recruit / Level 1 / Where you start" and "From 20 wpm": "Level N" is a number the rank already stands for; fix: drop the "Level" line, tooltip "Level 5".
- /teams/, /camps/, /classes/: each row ends "Sign in  Optional" / "No account needed" (R2 status words on rows; and "Optional" repeated on every row). Fix: cut "Optional" (the page's one line says accounts are optional).
- /drills/: rows "Home row | Rows and hands | asdfghjkl; | Type": group name repeats on each row (R1) ("Rows and hands" per row); keep the group as a heading.

## Boards, leaderboards, profiles, races, Field Post (source only; service unreachable offline)
- /leaderboards/, /leagues/, /most-improved/ and /leaderboards/games/ show only "The boards could not be reached..." here. Source notes: src/leaderboards.njk header comment promises "12th of 1,204 this week · 60 seconds · English" (R3 "12th/1,204"; R1: "this week", "60 seconds", "English" repeat the board name and period tabs) and "0.84 wpm from 11th, 3.10 wpm from the top ten" (R5: the gap detail). assets/js/lb/compete-values.js:189 and leaderboards-time-skill.js:282 `${ordinal} of ${total}` -> "12th/1,204". assets/js/lb/improved.js:24-25 "5 of 5" -> "5/5". Table row "31 places between" is an explanation inside a row (R5).
- /u/ (profile): assets/js/pages/u-boot.js lines 529 and 556 `3rd of 120` per board row -> "3rd/120"; line 556 repeats the board name in the row and in its label (R1).
- /r/ (result link), /f/ (invite), /p/ (progress): error states say what happened plus what to do, ok. "/f/" title "This invite is not in use" + line "Ask your friend for their link or their code again." fine (one line of explanation).
- Races: src/assets/js/social/group-race.js:31 `placeText` "2nd of 5" -> "2nd/5". Camp boss: shared-boss.js:85 "Health left: 40 of 100. The camp has done 60 damage this week." (R1: two sentences stating one fact; R3). Classes: social/classes.js:201 "Done by 3 of 5" -> "3/5". Families: social/families.js:59 "12 of 30 min" -> "12/30 min"; "Goal met: 30 min" is a status sentence beside a mark (R2). Reading: social/reading.js:62 "Chapter 2 of 18" -> "2/18". Bracket: social/bracket.js:101 "Round 2 of 4." -> "2/4". Tour: tour/tour.js:209 "Step 1 of 6" -> "1/6" (visual only).
- /board/ (The Assembly): "Suggest an idea, report a problem, and vote on what I build next." lede wraps to 2 lines; "0 posts" + hidden "No posts match these filters. 0 posts" (R1/R2, the hidden text is fine for screen readers). "A post never shows who sent it. Add yours from the Dead Drop." second explanation line (R5: one line per page).
- Depot public pages: none found outside You.

## What's new, roadmap, About, Privacy, Contact
- /changelog/ (src/changelog.njk lines 31-32; rest of cards from src/changelog/*.md): R5: two explanation lines under the title ("Every change you would notice, newest first. The Battle Plans show what comes next." and "Have an idea? Bring it to the Assembly."). Fix: keep one. R1: "371 changes" count under the title and each card repeats "Labels: Typing test You and your profile" (R1, labels are a filter, put them in the tooltip or an icon). R4: titles wrap: "The Mountain cabin and the Desert outpost, outside", "The cursor rides higher, and Type this page finds your place", "Partner keyboards bring their own sound and light" (release titles, shorten each to one line at 390 is a copy job in src/changelog/release-*.md).
- /roadmap/ (src/roadmap.njk lines 35-36, 60): R5 two explanation lines ("What I plan to build, what I am building, and what went live in the last 60 days." + "Have an idea? Bring it to the Assembly."). Row "Every idea and problem" duplicates the Assembly link in line two (R1). Fix: keep the lede, cut the Assembly line, keep the row.
- About: no page. Privacy (/privacy/): long article; item "Cookies (none: Umami uses anonymous hash-based session keys)" R1 explanation inside list; not in scope for the card rules beyond that. Heading "Optional aggregate analytics, currently active" wraps (R4).
- /contact/ (Dead Drop): R1/R5: "Send a note to CrimsonCypress834." then "What would you like to do?" then two rows: the second heading adds nothing: cut "What would you like to do?" (the two rows say it). Header wraps at 390: page lede "Send a note to CrimsonCypress834." fits; fine.

## Menus and footer (shared by every page)
- Footer (src/_includes/partials/footer/site-footer.njk): group titles appear twice in the DOM per group: a button label AND a `.site-footer__name` span (hidden by CSS at one width). On a phone only one shows; fine. The closing line "GuerillaType is a free maximalist typing website that offers the tyranny of choice to all Comrades. Power to the typists!" is on every page: a slogan that restates the site (R1/R5); fine to keep one line.
- Footer duplicates the tab bar's five sections (Practice, Play and Compete, Library, Learn): R1 across the page, not within a card. Not a break.
- Tab bar: labels fit (Practice, Compete, Library, Play, Learn). Menu pages /menu/practice/: clean headings; "Every mode" fine.
- Phone menu "Play and Compete" vs bar "Play" and "Compete": two names for one group, a consistency point only.

## Summary: findings by area and rule
| Area | R1 | R2 | R3 | R4 | R5 | Total |
|---|---|---|---|---|---|---|
| Shared library lists (kinds) | 6 | 0 | 1 | 5 | 1 | 13 |
| Home | 0 | 0 | 0 | 0 | 0 | 0 |
| Library (library, books, stories, dictionary, reader, today) | 5 | 1 | 5 | 2 | 1 | 14 |
| Learn (lessons, challenges, ranks, drills, teams, guide) | 8 | 3 | 3 | 1 | 1 | 16 |
| Boards, profiles, races, Field Post (source) | 4 | 1 | 11 | 0 | 2 | 18 |
| What's new, roadmap, Privacy, Contact | 4 | 0 | 0 | 3 | 3 | 10 |
| Menus and footer | 1 | 0 | 0 | 0 | 1 | 2 |
| Total | 28 | 5 | 20 | 11 | 9 | 73 |

## Five worst
1. Similar list under stories and books: reason ("By the same author") and author on every row, wrapping (src/_includes/partials/book-reader.njk 349-366).
2. Challenges rows: count stated twice, "0 of 3 tiers." plus "0 of 100,000 words", plus date sentence (challenges.njk 61, challenges-boot.js 79/144).
3. Myth rows: "Prometheus and Pandora, part 1 of 6" wrapping, six in a row (scripts/import-myths.mjs 177).
4. Every library list: "Every X" heading and "about N minutes to type" on every row, plus orphaned "·" in letters (corpus/list.njk, kind-front.njk).
5. Lessons: "Lesson 1 of 501. Stage 1: Home row." and rows with three labels each (lessons.njk 62, rows).

## Mechanical gates
Hook: a new gate, scripts/check-declutter.mjs, using scripts/lib/gate-browser.mjs and the page list in scripts/lib/calm/pages.mjs (one address per page kind, already at 390x844, with the CONTENT exemption that skips literature). It would share measure.mjs's DOM walk. check-no-ellipsis.mjs reads CSS only; add a live half here.
- R4 (mechanical): for each element in a card/row/title selector (lib-item__title, shelf__name, glist__label, changelog__title, page headings), count line boxes with a Range (getClientRects) at 390; more than one fails. Allowed list in the gate with reasons (real titles of works). Ceilings per page like calm ceilings (a number may only go down).
- R3 (mechanical): regex /\b[\d,]+ of [\d,]+\b/ on visible text (excluding .sr-only/visually-hidden and literature) in main. Also source scan in node: `of \$\{` and `{{ ... }} of {{` in src/**/*.njk and assets/js (not the aria-label/tooltip strings, which are allowed). This one is cheap and could live in check-voice.mjs as a new area, which already reads templates and macros.
- R1 (mechanical, partial): inside a row (li, .lc-row, .glist__row, card), the same trimmed string twice among leaf text nodes, or a leaf string that equals (or is contained in) the page's h1/section heading ("Every myth" under "Myths"). Plus: same text on every row of a list (a column that never changes: "Aesop", "Optional", "Beginner").
- R2 (mechanical, partial): visible leaf text matching /^(no |not |none|nothing|0 |you have|your .* shows here)/i or ending in a full stop in a glist row; allow-list. A mark (svg/check) plus a text sibling in the same row that says the same word ("done", "Typed") fails.
- R5 (not mechanical on prose). Mechanical part: count visible <p> and .lede paragraphs between the h1 and the first control, more than one fails (src: .page-title__lede), reusing calm's `words` measure with a ceiling for page explanation. A tooltip holding an action can be checked by looking for links or buttons inside [data-tip] content.
- check-calm.mjs already records words, first controls and screens as ceilings per page; a "dup" and "wrap" number added to measure.mjs would get ceilings for free, which is the lowest-friction hook: the same ratchet, no new gate.
