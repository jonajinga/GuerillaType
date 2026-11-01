# Stats page audit, 1 November 2026

Read-only audit of `/stats/` on `task/video-speed` (e2ef8bb), built with `OG_SKIP=1 npm run build` and served from `_site/` on port 8790. Probes were Playwright scripts under `/tmp/stats-audit/` (not in the repository). Profiles were written by the real code: `recordSession()` called in the page under `page.clock.setFixedTime()` and a `timezoneId`, real runs typed on `/practice/?mode=words&words=10`, or `updateActive()` with sessions shaped as the recorder writes them.

Left out because the owner is already on them: the calendar's UTC dates (`viz-contribution-d3.js` lines 38 and 124), and opening a run's detail and Share from the calendar's day panel.

## What works

- Today's runs appear correctly everywhere except the calendar. I tested Berlin at 00:15, Tokyo at 08:30 and (real clock) 00:54, Denver at 00:20 and 21:30 (1 November is the US daylight-saving change), and UTC at noon. The Runs tile, the streak, "XP earned today", the History table, Recent runs and the trend all showed the right runs at the right local times. The calendar and its day panel were wrong in every zone east of UTC and for evening runs west of it, which is the known bug.
- History: sorting on all eleven columns in both directions, `aria-sort`, paging (focus moves to Previous on the last page), mode, list, length, date and best filters, presets, and the CSV all work with 1,000 mixed runs. The CSV holds every filtered row, uses the local date in its name, and puts an apostrophe before a formula (`'=HYPERLINK(...)`). There was no page overflow at 390 px. Load and draw took about a second with 1,000 runs.
- No page errors and no failed requests at 390 px or 1440 px with an empty profile, one run, or 1,000 runs. The only warnings came from Playwright blocking the service worker.
- `npm run voice` passes (18 of 18). Several of the wording problems below are in strings it does not read.

## 1. Bugs, most serious first

Count: 2 serious, 8 medium, 9 minor.

### Serious

**B1. Every per-key number is wrong once a key has more than 200 samples: the heatmap, Slowest keys, the character report, the keystroke total and the bigram chord's colors.**
- Where: `engine/adaptive.js` lines 53 to 64 (`perKey`, `MAX_KEY_N = 200` at line 20) and 87 to 96 (`perBigram`, `MAX_BG_N = 100`). Once a key reaches the cap, `n` stays at 200 while `errors` and `sumMs` are multiplied by 0.95 and the new sample is added. Their steady state is 20 times one sample, so `errors / n` and `sumMs / n` sink to a tenth of the true rate. Bigrams sink to a fifth. The stats page reads these as if they were plain counts:
  - `stats/viz-keyboard.js` lines 35 to 42 (colors) and 128 to 132 (tooltip, which also prints `errors` unrounded);
  - `stats/viz-per-key-d3.js` lines 20 to 29, where `avgMs` divides `perCharDetail.sumMs`, a lifetime sum that only grows, by the capped `perKey.n`, so it climbs without limit;
  - `stats/viz-character-table-d3.js` lines 16 to 25 (the same mix) and line 73 (errors printed raw);
  - `pages/stats-boot.js` lines 194 to 203 ("N keystrokes across K keys", the sum of capped `n`);
  - `stats/viz-bigram-chord.js` line 64 (`errRate`) and line 190 ("N samples · X% of them wrong").
- How I confirmed it: in the page I ran 6,000 English words through `AdaptiveModel.record()`, with "e" wrong 8% of the time, every other key 3%, "y" at 340 ms and the rest at about 160 ms, then saved the model and opened `/stats/` (`keys.mjs`). The truth from `perCharDetail` was e: 2,433 samples, 9.1% wrong, 160 ms. The page showed:
  - Heatmap tooltip: "e · 200 samples · 2.6391304762895818 errors · avg 16 ms". In speed view "e" and "t" read 16 ms.
  - Slowest keys: e at 1.32% and 1,944 ms. Sorted by Avg ms the order was space 4,798 ms, e 1,944, o 1,666, t 1,416, h, a. The truly slow key, y at 340 ms, came below all of them.
  - Character report row: "e 200 2.6391304762895818 1.3% 1944ms".
  - Heatmap summary: "4,388 keystrokes", against about 30,000 typed.
  - Keys at a glance, which reads `perCharDetail`, was right: e, 2,433 samples, 9.1%.
- What the person sees: after a few minutes of typing, their weakest common letters look clean and fast on the heatmap and slow and clean in the two tables. The keys that really slow them down drop down the list, and the error column shows sixteen-digit decimals.
- Fix: on the stats page, take samples, errors and time from `perCharDetail` (lifetime sums, as the key strip already does), round the numbers, and hold the bigram chord to the same rule or mark its rates as recent. Separately, make the model's decay keep the rate: multiply `n` by the same 0.95, or decay by `1 - 1 / MAX_KEY_N`. Then `weak()` (lines 127 to 150), which drives adaptive practice from the same numbers, stops under-weighting common keys. I did not measure that effect on practice.

**B2. The Streak tile shows a streak that ended long ago.**
- Where: `pages/stats-boot.js` line 65 prints `lifetime.streakDays`, which `session-recorder.js` (lines 238 to 246) rewrites only when a run is saved. `nav.js` line 246 (the line beside Stats in the menu) does the same. `engine/public-summary.js` lines 51 to 57 (`currentStreak`) already does it right for the public page: the streak is 0 unless the last active day is today or yesterday.
- How I confirmed it: a profile with `streakDays: 9`, `lastDay: "2026-10-20"` and its last run on 26 October showed "9d" on 1 November (`hist.mjs`).
- What the person sees: a streak they lost days ago, until their next run resets it to 1.
- Fix: use `currentStreak(profile)` in both places.

### Medium

**B3. The calendar's day panel has no Close button and no hourly strip, and the page's own day panel code never runs.**
- Where: `stats/viz-contribution-d3.js` lines 231 to 286. `renderDayPanel()` replaces the whole content of `#contrib-detail`, so the template's title, the Close button, `#contrib-day-svg` and the list (`stats.njk` lines 77 to 84) are gone after the first click. `openDay()` in `pages/stats-boot.js` lines 118 to 155 is never called, so `renderDayStrip()` never draws. The Close listener (line 166) sits on a button that has left the page. `#contrib-summary` (`stats.njk` line 76) is never filled.
- How I confirmed it: after a click on a cell, `#contrib-detail-close` and `#contrib-day-svg` no longer exist (`tz.mjs`, every scenario, "hasClose: false, hasDayStrip: false").
- What the person sees: a panel that stays open until the page is reloaded, and never the hour-by-hour strip that the code and its comments describe.
- Fix: draw into the template's own elements and keep its Close button, or have the D3 click call `openDay()`. This is the same file and panel the owner is reworking, so it belongs in that change.

**B4. The calendar cannot be used from the keyboard.**
- Where: `stats/viz-contribution-d3.js` lines 98 to 128. The cells are plain `<rect>`s with a click handler and a `<title>`. They have no `tabindex` and no role, and nothing responds to Enter or Space. The fallback in `viz-contribution.js` has `role="button"` and `tabindex` but is given no `onSelect`, so Enter does nothing there either.
- How I confirmed it: 0 of 365 cells are focusable (`a11y.mjs`).
- What the person sees: a keyboard or screen reader user cannot open any day. Phone users get no tooltip either, since `<title>` shows only on mouse hover.
- Fix: one tab stop for the grid, arrow keys between days, Enter or Space to open, and the date and counts as each cell's name. Also part of the owner's calendar work.

**B5. "Speed trend (last 30 runs)" draws the last 100 runs.**
- Where: `stats/viz-trend-d3.js` line 23 (`opts.n || 100`). The heading is at `stats.njk` line 88, and `sitemap-human.njk` line 139 says "your last 30 runs, plotted". Only the fallback (`viz-trend.js` line 5) draws 30.
- How I confirmed it: 100 dots with 1,000 runs (`hist.mjs`, "trendDots": 100).
- What the person sees: a sentence that is false, which breaks the rule that every sentence on the site must be true.
- Fix: pass `n: 30`, or change both sentences to the number actually drawn.

**B6. The trend counts flagged runs, and a 0 wpm run pushes the newest dot off the chart.**
- Where: `stats/viz-trend-d3.js` lines 22 to 31. Runs are numbered before the `wpm > 0` filter, while the x scale is sized to the count after it. Runs flagged as suspect are not left out.
- How I confirmed it: with 40 runs, one at 0 wpm and one flagged at 320, the newest dot was drawn at x 721 in a 720-wide viewBox (off the chart), and the y axis ran to 300 (`trend.mjs`).
- What the person sees: one flagged run flattens every real run into a strip at the bottom. A rare empty run hides their latest result.
- Fix: filter first, then number the runs. Leave flagged runs out and say how many, as the history histogram does (`history.js` lines 219 to 222).

**B7. Recent runs shows the timed-test setting as every run's length.**
- Where: `engine/typing-engine.js` line 962 puts the timer setting into `duration` for every mode, and `engine/session-recorder.js` line 125 stores it. `stats/viz-sessions-d3.js` line 35 and line 80 print it as "· 30s", and "By duration" (line 46) sorts on it. `history.js` line 64 guards it with `mode === "time"`; this list does not.
- How I confirmed it: a real 10-word run typed in 5.4 seconds was stored as `"mode":"words","duration":30` and listed as "words · 30s" (`real.mjs`).
- What the person sees: lessons, quotes and word tests all listed as 30-second tests, and a duration sort that means nothing.
- Fix: show `duration` only for time mode and the elapsed `ms` otherwise. Better, store `duration` only for time runs.

**B8. "Keys at a glance" makes up a "Top speed" and calls the average the "Last speed".**
- Where: `stats/viz-key-strip.js` lines 36 to 40 (`topByCh = s.wpm * 1.2`, "for now we approximate") and lines 58 to 66. The subtitle repeats the claim (`stats.njk` line 116).
- How I confirmed it: E showed "Last speed: 75.1 wpm, Top speed: 90.1 wpm". 90.1 is exactly 1.2 times the lifetime average (`keys.mjs`).
- What the person sees: a number that was never measured. This breaks the rule "a count shown to visitors is computed from the data or left out".
- Fix: remove Top speed, rename Last speed to Average speed, and change the subtitle to match.

**B9. A flagged run can set the Best acc tile.**
- Where: `engine/session-recorder.js` line 179 updates `bestAccuracy` with no `!entry.suspect` check. The owner's rule of 15 October (comment at lines 222 to 225) is that a flagged run counts toward nothing. Lines 330 to 336 also add flagged runs to `hourly`, while `daily` (line 227) leaves them out.
- How I confirmed it: a recorded run at 300 wpm and 100% accuracy, flagged, set the tile to "100%" (`bests.mjs`).
- What the person sees: a best accuracy that comes from a run the site itself says does not count.
- Fix: add the suspect check. The sync fold keeps the larger value (`sync/merge.js` line 572), so profiles that already have a wrong best keep it unless it is worked out again from the kept runs.

**B10. `profile.hourly` grows forever and is never shown.**
- Where: written on every run (`session-recorder.js` lines 330 to 336), summed by sync (`sync/merge.js` line 87), capped nowhere (nothing for it in `engine/limits.js`). Its only reader is `renderDayStrip()`, and nothing calls that (B3).
- How I confirmed it: by reading the code. A search for `hourly` finds no other reader.
- What the person sees: nothing, which is the problem. Each active hour adds about 60 characters to the one localStorage value that the recorder trims runs to protect (`PROFILES_SOFT_LIMIT`). That is roughly 65K characters a year for someone who types in three different hours a day, and it is uploaded with every sync.
- Fix: either show it (see enhancement E7) or cap it to a window, such as the 53 weeks the calendar draws, in both the recorder and the merge, through `limits.js`.

### Minor

**B11. Every Recent runs row says "no per-word data".** `stats/viz-sessions-d3.js` lines 40 and 106 to 116 read `s.perWordWpm`, which the recorder never stores (`session-recorder.js` lines 121 to 141; the engine has it, at `typing-engine.js` line 964). Confirmed on a real run: "words · 30s no per-word data 138 wpm". Fix: drop the sparkline column, or draw it from the keystroke replay in IndexedDB when one is kept.

**B12. Personal bests by mode shows raw keys for four modes.** `pages/stats-boot.js` lines 399 to 409 have no case for book, idiom, poem or parable. Confirmed: "book · total", "idiom · total", "parable · total", "poem · total" (`bests.mjs`). Fix: add the four labels.

**B13. A quote's length is named differently in the two best lists.** `bestKey()` (`session-recorder.js` line 466) uses `bucketLength()` (lines 512 to 518, with "epic" from 500 characters), while the History length (line 508) uses `quotes.js` `bucket()` (lines 13 to 18, no epic). Confirmed: one 520-character quote is "Quote · epic" in the panel and "long quote" in History. A long-quote best in one list can differ from the other. Fix: use one bucket function. Existing `quote:epic` keys would need reading as `long`.

**B14. Two elements have the id "history".** The section has `id="history"` (`stats.njk` line 197), and `auto-toc.js` line 23 gives the `<h2>History</h2>` the same slug. Confirmed: SECTION and H2 both have `id="history"`. This is the trap the comment at `stats.njk` lines 146 to 149 describes for the bigram chord. Fix: rename the section, for example `history-section`. Nothing links to `#history` except the page contents.

**B15. The page contents list starts with a heading nobody can see.** `auto-toc.js` line 16 picks up the print cover's `<h2>Typing statistics</h2>` (`stats.njk` line 39, inside `aria-hidden="true"` and `.print-only`). Confirmed: the first entry, "Typing statistics", is visible and leads nowhere. Fix: skip headings inside `[aria-hidden="true"]` or `.print-only`.

**B16. Two section lines describe controls that work differently.** "Character report: Click a column header to sort" (`stats.njk` line 133), but the D3 table sorts with toolbar buttons and its headers do nothing (`viz-character-table-d3.js` lines 48 to 63). "Slowest keys" (line 109) opens sorted by error rate (`viz-per-key-d3.js` line 10). Also false: the per-finger caption "cool is fast, warm is slow" (`viz-per-finger-d3.js` line 115), since the bars are gray ink washes from `inkRamp` (line 71). Fix: rewrite the three lines, or change the defaults to match them.

**B17. The calendar's Month and Week views are mislabeled.** "Month" draws 84 days, about twelve weeks, and "Week" draws 14 days (`viz-contribution-d3.js` lines 26 to 29, buttons at `stats.njk` lines 70 to 72). Fix: rename them (for example "12 weeks" and "2 weeks"), or draw a calendar month and a week.

**B18. The page is never refreshed after it loads (not confirmed in a browser).** `stats-boot.js` has no `pageshow` handler and no `storage` listener. `quotes-boot.js` line 290 and `corpus-boot.js` line 97 both handle a page restored by the Back button. Chromium in this sandbox refused the back-forward cache for a circumstantial reason (BrowsingInstanceNotSwapped) and named nothing on the page itself (`bfcache.mjs`), so Stats then Practice then Back may show an old page in a normal browser. A stats tab left open while runs are typed in another tab certainly stays stale. Fix: reload on `pageshow` with `persisted`, and on a `storage` event for `tt:profiles`.

**B19 (outside the page, found in the date sweep). The backup file is named with the UTC date.** `profiles.js` line 601: an export at 8 PM in Denver is named for tomorrow. Fix: `localDayIso()`, as the history CSV already does (`history.js` line 441).

### Dates taken in UTC across `src/assets/js` (probe 2)

- Not meant: `viz-contribution-d3.js` lines 38 and 124 (known), `profiles.js` line 601 (B19).
- Meant, and correct: `engine/ranked.js` line 57 (the daily board is a UTC day); `session-recorder.js` lines 537 to 541, `achievements.js` lines 31 to 36 and `sync/merge.js` lines 354 to 359, which do arithmetic on "YYYY-MM-DD" keys read as UTC midnight and are right in any zone; every `at: new Date().toISOString()` (a timestamp, shown later in local time).
- Already local: `util/format.js` (`localDayIso`, `localHourKey`), `share/result-link.js` line 70, `lb/boards.js` line 217, the achievements' hour and weekday tests, and the History table and CSV.
- Not checked: server code (`workers/api/src/profile/routes.ts` line 77, `workers/api/src/social/common.ts` line 66, `functions/s/index.js` line 113).
- One edge left as it is: with sync on, a run typed on a device in another time zone sits under that device's date in `daily`, while this device files it under its own date in History and the day panel. They can disagree by a day. That is rare, and I did not test it.

## 2. Smaller problems

### Wording (CLAUDE.md and the glossary in `plans/copy.md`)

- "acc" where the glossary says accuracy: the "Best acc" tile (`stats.njk` line 48), the History column header (`history.js` line 44), the day panel's "avg 96% acc" (`viz-contribution-d3.js` line 275) and the fallback table (`stats-boot.js` line 734).
- The Missed words button says "Reset" (`stats.njk` line 177). The glossary says clear, which is what its own tooltip says.
- Mode names are shown as code ids in the History Mode column and filter (`history.js` lines 267 and 378), Recent runs (`viz-sessions-d3.js` line 80) and the day panel (`viz-contribution-d3.js` line 264). One example is "custom" for your texts; the mode-bests panel already says "Your texts".
- The History List column shows the selected word list (en-1k) for quote, lesson, book and other runs whose text did not come from it, which `history.js` lines 94 to 98 itself says.
- Trend tooltips read "11/1/2026 -- 60 wpm @ 96% (time)" (`viz-trend-d3.js` line 141): a double hyphen as a dash, and "@". The voice gate misses it because it does not read this template string.
- The fallback calendar's tooltips say "session" and "sessions" (`viz-contribution.js` lines 80, 135, 173 and 203). They appear only when D3 fails, and the voice gate misses them too.
- "hits" in Slowest keys (`viz-per-key-d3.js` lines 110 and 112) where every other chart says samples.
- "Bigram chord" and "trigrams" are jargon; search and the menu call the section "Letter pairs" (`search.js` line 81).
- Shortened words: "chars", "Avg ms", "avg keystroke", "cons".
- "1 run · 58 characters typed · 0 minutes in all." (`stats-boot.js` lines 91 and 92) for runs under a minute in total. "Under a minute" reads better.
- The length filter says "short quotes" while the cell says "short quote" (`history.js` line 542 against line 75).
- Glyphs used as icons: ⚠ for a flagged run (`history.js` line 381) and ★ and · for achievements (`stats-boot.js` line 364). The icons plan names Lucide flag and medal for these.

### Accessibility

- The sort labels in Slowest keys are SVG `<text>` with click handlers (`viz-per-key-d3.js` lines 62 to 75): not focusable and with no role, so the keyboard cannot reach them.
- The sort buttons in Recent runs, the character report and Missed words mark the active one with a class only (`viz-sessions-d3.js` line 65, `viz-character-table-d3.js` line 99, `viz-missed-words-d3.js` line 86). They need `aria-pressed`, as the calendar and heatmap toggles have.
- Charts have an `aria-label` but no role and no text version (trend, per-key, per-finger, lesson trends, chord, calendar). This is already planned (`plans/accessibility.md`, item 18 and phase 4, step 5).
- Trend dots and calendar cells give their details only in SVG `<title>`, which a touch screen never shows.
- The History table has no caption or accessible name (`history.js` line 293).
- "Delete link" has the accessible name "Delete this run's short link" (`stats-boot.js` line 689), which does not contain the visible label (WCAG 2.5.3).
- Keys at a glance adds 26 tab stops whose only job is a tooltip (`viz-key-strip.js` line 66), and its subtitle says "Hover", which a phone cannot do.

### Phone width (390 px)

- History scrolls sideways inside its box. Only When, Mode, List and Length show, so speed and accuracy are off to the right.
- Recent runs hides the mode (`stats.css` line 184), so a row says when and how fast, not what was typed.
- The year calendar's cells are about 5 px and its month labels are about 5 px text. The trend's labels are as small, and `preserveAspectRatio="none"` (`viz-trend-d3.js` line 37) stretches them.

### Code hygiene

- Unused static imports in `stats-boot.js` are still downloaded: `renderTrend` (line 7), `renderContribution` (line 9), `renderPerKey` (line 12) and `renderPerFinger` (line 13). Also dead: `openDay` (line 118), `formatAgo` (line 316), the legacy Missed words code after a bare `return` (lines 282 to 314), and the whole of `stats/viz-ring.js`.
- The Missed words Clear handler imports `../util/modal.js?v=1` and `../profiles.js?v=1` (lines 332 and 343), which load second copies of modules the page already has.
- Runs from an older format or a hand-edited backup with no `raw` or `cons` show "0" and "0%" and export 0 (`history.js` lines 77 and 79). An empty cell would be true. The recorder has always written both, so only imports are affected.
- Challenge runs are stored under their challenge's mode (`practice-boot.js` line 692). In History they look like plain tests and can hold the "best" badge for a time or words length, and `bestKey()`'s `challenge` branch (`session-recorder.js` line 467) never runs.

## 3. Enhancements worth building

Everything here stays in the browser and is private by default. It costs nothing and is the same for donors as for anyone. Any new field in the profile needs a merge rule in `sync/merge.js`, and its cap goes in `limits.js`.

| # | What | What it gives a typist | Size | Rules to respect |
|---|---|---|---|---|
| E1 | **Summary first** (the owner's decision 23 of 17 October, `plans/minimal-ui.md`, not yet built): today's runs and minutes, average speed and accuracy over the last 10 and 100 runs, current and longest streak, then each report as a collapsed section with a one-line summary. | The answer to "how am I doing?" on the first screen. Today there is no average speed anywhere on the page. | Medium | Every count is worked out from the data. "Run", "test", "speed", "personal best". |
| E2 | **One run list with detail.** Any History row opens the results card's detail (chart, character counts, words, the replay when IndexedDB still has it) with Share, and Recent runs folds into History. | Looking back at a single run, sharing it from the full history (today Share is only on the last 60 rows), and one list in place of two. The owner's calendar panel work can use the same view. | Medium | Your texts never leave the device (`share/session-link.js` already decides). |
| E3 | **A trend that answers "am I improving?"**: choose the kind of test (for example only 30-second tests on en-1k), the range (30, 100, or every kept run), show weekly medians of speed and accuracy and mark each new personal best. Flagged runs are left out and counted. | Today the trend mixes lessons, quotes and timed tests in one line, so it cannot show progress. | Medium | A count shown is computed or left out. Leave the legacy fallback simple. |
| E4 | **A daily goal**: `settings.dailyGoalSec` (600) already exists and nothing reads it, and `viz-ring.js` is already written. Show "6 of 10 minutes today" on the stats page and the results card, with the goal set in Settings. | A small daily target, which is what builds a streak. | Small | No notifications. Lucide icons only. The streak rule stays the recorder's. |
| E5 | **"Practice these keys"** beside the corrected key report (after B1), linking to `/practice/?mode=adaptive` (the same link as the results card's Practice weak keys) or to a drill of the worst five keys. | Turns the heatmap from a picture into practice, as Missed words already does. | Small | The word filter applies to generated drills. |
| E6 | **Delete a run** from History (and "this was not me"), with a confirm. Totals, bests and the streak are worked out again from what is kept. | Removes the run a cat or a friend typed. Today nothing can remove a run. | Medium to large (sync needs a deletion note, like `markReset`) | "Delete" only because it is gone for good. The deletion must reach other devices. |
| E7 | **When you type best**: speed and accuracy by hour of day and day of week, from the kept runs' local times. This would replace or use `profile.hourly` (B10). | Shows whether mornings or evenings are better for practice. | Small | Local time, as `localHourKey`. |
| E8 | **"Show as table"** under every chart (`plans/accessibility.md`, phase 4, step 5, decided). | The data for screen readers, and exact numbers for everyone. | Medium | Already planned. |
| E9 | **This week against last week**: runs, minutes, median speed and accuracy, and the weakest keys, in the empty `#contrib-summary` line. | Weekly progress in one sentence. | Small | Plain sentences, computed counts. |
| E10 | **A games panel**: `profile.gameStats` (rounds, high score, best streak, per game) is kept and shown nowhere on the stats page. | Games count as practice, and players see their records. | Small | "Round" for a game, never test or run. |
| E11 | **Bests where a best means something**: per lesson and per drill (from `lessonBests` and `challengeBests`) in place of one "Lesson" and one "Drill" best for the whole course, and challenge runs labeled in History. | A personal best you can beat on the same text. | Small to medium | "Personal best", never "mode best". |
| E12 | **A personal best timeline**: each time a time or words best moved, for example "30 seconds: 52, then 61, then 68 wpm", drawn from History and `modeBests`. | Milestones that keep someone going. | Small | Kept runs only, and say so (as the "best" badge does). |

The five I would build first: E1 (summary first), E2 (one run list with detail and Share), E3 (a trend you can filter), E4 (daily goal) and E5 (practice the weak keys). B1, B2 and B5 should be fixed before any of them, since E1, E3 and E5 rest on those numbers.
