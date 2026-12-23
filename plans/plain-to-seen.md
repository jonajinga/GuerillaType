# From plain rows to figures you can see

Written December 23, 2026, at the owner's request of the same day, with a picture of the Coach page: "there are many instances where we have a great page broght down by plain text like here in the coaching page. surely we can come up with world class design/best in class design here and in other places like this?"

The owner approved it whole on December 23, 2026, with the recommended answer to every question in section 5: "i approve the plain to seen and the footer plans entirely". Each release takes the next free number; PS1 to PS7 are working names, and all seven are built. The second sweep, signed in, is still to come (question 8). The boards are a private page; the coordinating session holds its address. The code that draws them is in `notes/boards/plain-to-seen/` and is no part of the built site. Every figure in them comes from the site's own code, run on a made-up history.

The two faults in the owner's picture, a count of 102.2 presses and mix-ups out of order, were mended apart from this plan, on `task/coach-figures`.

## What was wrong

Checked at release 795 with the two faults mended, on a history made to match the owner's picture.

1. **Figures that must be read.** A finding opens to rows of label and figure, all in one size.
2. **Four black buttons.** Three findings open and the week's plan give four, each as wide as the page.
3. **Nothing parts one finding from the next.**
4. **A bare link stands as an action**, small and underlined, under each black button.
5. **The plan does not look like something to finish.** "Sittings 0/3" is a row like any other, and the page puts the plan below the findings.

## The rules this plan keeps

- Fewer words, not more. The owner: "We need less explanatory text on these types of cards, use i modals when necessary. Also some of the plain underlined text can be made into nice buttons".
- A drawing shows a figure or it is not there. No ornament, and no row of small chips.
- Every drawing has its words for a screen reader, and none rests on color: a gap is hatched, a key pressed by mistake has a dashed edge, the usual is a tick, and a bar has its figure beside it.
- A bar starts at zero. Bars set side by side share one scale.
- A line is drawn from the figures there are, never from points between them that nobody measured.
- A speed keeps the person's unit after it. Text wraps and is never cut off.
- Nothing here runs while a person types.
- Nothing is removed (`plans/quiet.md`, decision 2). What leaves a page's face goes one press down.

The results card belongs to `plans/results-sections.md`, on `task/plan-results-sections`; this plan shares its chart and does not redraw it. The Shop, Quarters, and pets are outside this plan.

## 1. The family

Six pieces, five of which the site already has in one place.

| Piece | What it shows | Used in | Made from |
|---|---|---|---|
| Against | A figure beside its usual, or two figures, on one scale | Coach, This month, Accuracy, By kind, Early and late | the bar and tick of Slowest keys (`.slow-keys__bar`) |
| Key | A key as a cap, and on a small keyboard where its place matters | Coach, Slowest letter pairs, Reports | `.key-cap`, and `viz/results-keyboard.js` |
| Pair | The key wanted and the key pressed, with a count | Coach, Errors | `.key-cap` |
| Line | A speed over a run or over weeks | Coach, Reports | the shared chart (`viz/chart.js`, RS1), at its smallest |
| Marks | A small count, up to 30; more than that is a bar | Coach's sittings and steps, Missions, Endurance | the circles of Today and the week's campaign |
| One main action | One black button on a page, the rest quiet | Coach, Ranked runs, Errors, Slowest letter pairs | `buttons.css` |

They belong in one module, `util/figures.js`, that returns HTML as strings and has no page, no storage, and no clock, and one stylesheet. A gate, check-figures, holds each piece to hand-worked widths, to its words, to both themes, and to 320, 390, and 1440 px.

## 2. Coach

**Direction A, the week first (recommended).** This week stands at the top of the page on a phone and beside the findings on a computer: its sittings as a track, its steps joined by a line that fills, and the page's one black button. Each finding is a card that shows its drawing closed. Opened, it adds what is left (the small keyboard, the accuracy, the runs counted), its own practice as a quiet button, and a button to its report.

**Direction B, the strongest finding first.** One finding fills the top of the page with the black button. The rest are cards, and the week is a strip below.

**Why A.** Everyone gets the same first press, and the plan's first step already answers the strongest finding that can be drilled. In B the button of the finding and the plan ask for the same minute, and the plan falls out of the first screen.

| On a phone | Today | A | B |
|---|---|---|---|
| Words, three findings open | 181 | 121 | 115 |
| Words, closed | 107 | 100 | 105 |
| Controls, open | 18 | 17 | 15 |
| Controls, closed | 12 | 11 | 11 |
| Black buttons, open | 4 | 1 | 1 |
| Height, open | 1,486 px | 1,750 px | 1,821 px |
| Height, closed | 896 px | 1,271 px | 1,470 px |

These count the Coach's own part of the page, without the header and the footer. `npm run calm` has not measured the drawings; it measures the built page in PS2.

### Each finding's drawing

| Finding | Drawing |
|---|---|
| mistakes-cost, mode-gap, new-layout, unsteady | Against, the gap hatched |
| late-mistakes, notice-late | Against, two bars |
| weak-keys, hesitation | Key, against all keys; the small keyboard once open |
| weak-pairs | Key, two caps to a bar, against the usual pair; the paths once open |
| mix-ups | Pair; the paths on the small keyboard once open |
| fades, fatigue | Line, from the mean of each quarter or split |
| plateau, rising, slipping | Line, from the measured readings |
| kind-of-mistake, short-runs | One bar, the share of a whole |
| few-days | Marks, fourteen days |
| review-due | Marks, the lessons waiting |
| next-lesson | One bar, the lessons passed |
| welcome-back | One large figure |

The words come from `engine/coach/words.js` as they do now. A finding gains a `view`, the numbers its drawing needs, so that no drawing reads a figure back out of a sentence. The boards' model does read them back; the site must not.

### The other states

- **A new person:** ten marks, those done filled, and Start typing.
- **No findings:** a tick and "Nothing stands out in your runs", with the week's plan, which today is hidden along with everything else.
- **A long history:** the first three findings and a button for the rest.
- **Practice done:** the heading says so, each step has its tick, and the page has no black button.

## 3. The sweep

192 pages and views, and six more reports of Stats, at 390 and 1440 px, with accounts on, with an empty profile and a full one. The script is `sweep.mjs`. The order is a judgment, from how near a page is to the bar and how much a shape would tell. No visitor figures were used.

| | Place | What brings it down | Piece | Gain | Words | Height |
|---|---|---|---|---|---|---|
| 1 | Progress, This month | six plain rows; last month hidden in tips | Against | high | 27 to 24 | 344 to 334 |
| 2 | Progress, Accuracy | five plain rows | Against | high | 22 to 26 | 296 to 244 |
| 3 | Stats, the list of reports, on a phone | names with scraps of text | all | high | 59 to 41 | 609 to 844 |
| 4 | Errors | three chips, a sentence, three rows | Pair, Against | high | 78 to 65 | 908 to 923 |
| 5 | Ranked runs, signed out | seven black Sign in buttons | One main action | high | 192 to 127 | 1,934 to 1,499 |
| 6 | Slowest letter pairs | ten tall rows, no practice | Key, Against | middle | 88 to 42 | 754 to 406 |
| 7 | By kind of typing | two columns of figures | Against | middle | 32 to 39 | 344 to 331 |
| 8 | Endurance, Speed by length | "None yet" five times | Marks | middle | 30 to 19 | 530 to 326 |
| 9 | Ranks | you must find yourself in a list | a rail and a bar | middle | 112 to 114 | 1,265 to 1,287 |
| 10 | Missions | counts as text | Marks | low | 76 to 73 | 1,114 to 1,114 |

Words and heights are of the part drawn, at 390 px. In Slowest letter pairs, the presses, the errors, and the threes of each pair move behind a press on the pair.

**Plain rows are right** in Settings, the Workbench, the menus, the sidebar of Stats on a computer, every long list (books, quotes, lessons, drills, word lists, authors, the entries of the Pay and Service books), the legal pages, About, What's new, and the guide. Today, Challenges, Achievements, Habits, Activity, Slowest keys, the Service book, and the games are drawn well already.

**Seen on the way:** "Quote" breaks into "Qu" and "ote" on a shared collection at 390 px, and Games and By work, in Stats, open to a bare title when they hold nothing.

**Not judged:** pages that need an account were seen signed out, and those that need the account service were seen without it: profiles, friends, camps, classes, families, the boards, and Site stats.

## 4. The releases

| | What a visitor gets | Files, mostly | Gates it touches |
|---|---|---|---|
| PS1 | This month and Accuracy as bars against last month | new `util/figures.js` and its CSS; `stats.njk`, `stats-boot.js` | stats-now, stats-numbers, stats-a11y, calm, voice; new check-figures |
| PS2 | Coach, direction A | `coach.njk`, `coach-boot.js`, `coach.css`, `engine/coach/findings.js` (`view`) | coach, calm, screen-reader, voice |
| PS3 | Errors, and Slowest letter pairs | `stats-boot.js` | stats-additions, stats-a11y, calm |
| PS4 | Ranked runs with one Sign in | `ranked-boot.js` | calm, ranked-cards |
| PS5 | By kind, and Speed by length | `reports-paint.js` | stats-reports, calm |
| PS6 | The list of reports, on a phone | `stats.njk`, `stats-boot.js` | stats-load, calm |
| PS7 | Ranks and Missions, with the two small faults above | `ranks-page.js`, the missions page | calm, ranks, missions |

Each is useful alone. The order in the table is by size of change. Decision 7 recommends Coach first, and the family then comes with PS2 in place of PS1. The Line waits for the shared chart of RS1; until then Coach may draw it with `viz/trend-line.js`.

### Ceilings

By the counts above, words fall on Coach and on seven of the ten places. They rise by 4 in Accuracy, 7 in By kind, and 2 on Ranks. Controls fall or stay everywhere but Speed by length, which gains the one button. Height rises on Coach (375 px closed), the list of reports (235), Ranks (22), and Errors (15). A ceiling rises only with the owner's word, and only by what `npm run calm` measures once a release is built.

## 5. The decisions

Each was answered as recommended (the owner, December 23, 2026).

1. **Coach: direction A or B?** Recommended: A.
2. **May Coach grow taller once, to what A measures?** Recommended: yes.
3. **With no findings, should the week's plan still show?** Recommended: yes.
4. **May the list of reports grow by about 235 px on a phone?** Recommended: yes. If not, leave PS6 out.
5. **May Accuracy, By kind, and Ranks gain those few words?** Recommended: yes, or trim until they do not.
6. **One black button on a page, as a rule for the whole site?** Recommended: yes, for pages; a window over a page keeps its own.
7. **Which goes first?** Recommended: Coach, bringing the family with it, then Progress, then Errors and Ranked runs.
8. **A second sweep, signed in?** Recommended: yes, after the first releases.
