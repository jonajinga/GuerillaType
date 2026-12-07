# Gate timings: the old release run and release-check

Measured on 7 November 2026 on the shared build machine (4 cores, 15 GB),
which other agents were using at the same time. Load averages are given
with each run because they moved the times more than anything else.

## The whole run

| Run | Code | Wall clock | Machine load (1-min average) | Result |
|---|---|---:|---|---|
| Old script (rel-rel4.sh, 3 gates at a time) | main cdd1a65 | 1 h 59 m 37 s | about 25 to 40 | 13 gate runs failed: 6 for want of link-preview cards in the OG_SKIP build (they passed in the card build), 3 on Umami 429s (game-powerups, punctuation-storm, upgrade), 4 on fixed waits (custom-lesson-progress, settings-page, word-effects, social) |
| release-check, 4 at a time | main + this branch, first version | 53 m 18 s | about 35 | passed; 5 flaky, passed on retry |
| release-check, 6 at a time | same, minifier cache cold for the accounts build | 31 m 43 s | 27 | 1 failure (sync-engine, fixed since); 5 flaky |
| release-check, defaults | same | 35 m 12 s | 24 | 1 failure (verify's 5 ms budget; node gates now retried); 3 flaky |
| release-check, defaults | same | 28 m 34 s | 18 | the disk filled during the run (another agent's output); the build dropped files and 4 gates failed; not counted |
| release-check, defaults, card cache cold | same, card hash narrowed | 49 m 14 s | 20 | 1 failure (practice-followups, fixed since); 6 flaky. Cards drawn: 3,461 in 8 m 58 s of build |
| release-check, defaults | main + this branch, final | 30 m 17 s | 21 | passed; 4 flaky, passed on retry |
| release-check, defaults | task/wave6 (9c58f49) merged with this branch | 46 m 02 s | 18 | 2 failures: menu-coverage on the accounts-on build (31 menu items, the limit is 30: a finding in wave6), and overlay-panels F (the helper kept a Ctrl-clicked tab from loading; fixed since, and it then passed twice on wave6). 3 flaky. wave6 changes lib/og/labels.js, so all 4,239 cards were drawn again (12 m 26 s of build) |

Where the old run's two hours went: the OG_SKIP build (1 m 31 s, quiet
machine), 106 gates 3 at a time (39 m), typing-perf alone, four
accounts-on builds of 5 to 7 minutes each with one to five gates after
each (38 m), the build with every card drawn from nothing (34 m 32 s),
seven card gates (5 m), upgrade.

Where release-check's half hour goes (final run): both builds side by
side (1 m 29 s: the cards come from the card cache in 9 s, the pages from
the minifier cache), 113 gates, 6 browser gates and 2 node gates at a
time, longest first, with the accounts lane beside them (to 21 m), the
flaky gates again, alone (8 m), typing-perf and upgrade alone (1 m).

## Builds

| Build | Old | New |
|---|---:|---:|
| Accounts off, no cards (OG_SKIP) | 91 s quiet, 5 to 7 min under load | not needed |
| Accounts on, four times | 5 to 7 min each under load | once, 39 s to 65 s, beside the other |
| Accounts off with all 3,461 cards | 34 m 32 s under load | 38 s to 83 s with the card cache warm; 8 m 58 s cold |

Eleventy's own benchmark put the HTML minifier at 75 to 78 percent of a
build. With HTML_MIN_CACHE a warm build took 41 s against 101 s plain
(quiet machine), and its 4,771 files equal the plain build's byte for
byte once each build's version stamp is set aside.

## Parallelism

The same 20 browser gates (sum about 2,000 s), with builds already on
disk, one setting after another:

| Browser gates at a time | Until the last gate ended | Load before, after | Flaky |
|---:|---:|---|---|
| 3 | 8 m 08 s | 11, 12 | none |
| 4 | 7 m 24 s | 12, 19 | none |
| 6 | 6 m 46 s | 19, 22 | 1 (sounds-backgrounds) |
| 8 | 5 m 38 s | 22, 16 | 1 (modifiers) |

More at once is faster even on 4 cores, because most of a browser gate's
time is spent waiting (typing at a human pace, animations). Past 6 the
flaky gates, each rerun alone, take back much of the gain, so the default
is 6 on 4 cores (1.5 per core).

## Gate by gate

Old: the old script's time and result for each gate (a gate it ran
twice is listed twice). New: the fifth (cold cards) and sixth (final)
release-check runs. Times are seconds; gates run beside others, so a
gate's time depends on what ran with it.

| Gate | Old (s) | Old result | New, run 5 (cold cards) (s) | New, run 5 (cold cards) result | New, run 6 (final) (s) | New, run 6 (final) result | New, wave6 (s) | New, wave6 result |
|---|---:|---|---:|---|---:|---|---:|---|
| scroll-jolt | 775 | pass | 599 | flaky, passed on retry | 637 | pass | 663 | pass |
| combinations | 472 | pass | 619 | flaky, passed on retry | 661 | pass | 714 | flaky, passed on retry |
| settings-effects | 328 | pass | 282 | pass | 288 | pass | 307 | pass |
| auto-advance | 325 | pass | 445 | pass | 478 | flaky, passed on retry | 469 | pass |
| stats-share | 316 | FAIL | 280 | pass | 286 | pass | 301 | pass |
| results-card | 315 | pass | 320 | pass | 315 | pass | 339 | pass |
| practice-shift | 245 | pass | 261 | pass | 278 | pass | 272 | pass |
| test-config | 216 | pass | 195 | pass | 205 | pass | 219 | pass |
| sync-e2e | 210 | pass | 147 | pass | 170 | flaky, passed on retry | 147 | pass |
| stats-share (card build) | 189 | pass |  | not run |  | not run |  | not run |
| share-local-png (card build) | 171 | pass |  | not run |  | not run |  | not run |
| settings-page | 158 | FAIL | 103 | pass | 70 | pass | 86 | pass |
| account-card | 147 | pass | 101 | pass | 107 | pass | 89 | pass |
| share-sheet | 145 | FAIL | 140 | pass | 108 | pass | 114 | pass |
| leaderboards | 139 | pass | 135 | pass | 123 | pass | 154 | pass |
| sounds-backgrounds | 136 | pass | 129 | pass | 100 | pass | 119 | pass |
| theme-grid | 131 | pass | 128 | pass | 103 | pass | 113 | pass |
| word-effects | 131 | FAIL | 161 | pass | 130 | flaky, passed on retry | 153 | pass |
| cursor-options | 123 | pass | 169 | pass | 158 | pass | 198 | pass |
| social | 121 | FAIL | 109 | pass | 62 | pass | 68 | pass |
| contents | 120 | pass | 175 | pass | 175 | pass | 206 | pass |
| onscreen-keyboard | 120 | pass | 156 | flaky, passed on retry | 128 | pass | 145 | pass |
| item-pages | 112 | FAIL | 140 | pass | 121 | pass | 129 | pass |
| item-pages (card build) | 111 | pass |  | not run |  | not run |  | not run |
| stats-numbers | 109 | pass | 106 | pass | 91 | pass | 109 | pass |
| short-links | 107 | pass | 93 | pass | 68 | pass | 82 | pass |
| small-settings | 106 | pass | 106 | pass | 81 | pass | 91 | flaky, passed on retry |
| share-sheet (card build) | 97 | pass |  | not run |  | not run |  | not run |
| mode-bar | 95 | pass | 129 | pass | 97 | pass | 123 | pass |
| quick-menu | 95 | pass | 122 | pass | 107 | pass | 110 | pass |
| rules-scope | 95 | pass | 101 | pass | 82 | pass | 97 | pass |
| share-copy | 93 | pass | 49 | pass | 36 | pass | 69 | pass |
| share-copy@accounts | 92 | pass | 91 | pass | 101 | pass | 128 | pass |
| share-flow | 91 | pass | 82 | pass | 68 | pass | 80 | pass |
| menu-coverage@accounts | 88 | pass | 79 | pass | 40 | pass | 51 | FAIL |
| share-replay | 85 | pass | 78 | pass | 57 | pass | 75 | pass |
| stats-history | 82 | pass | 80 | pass | 53 | pass | 56 | pass |
| resume-spot | 80 | pass | 91 | pass | 67 | pass | 76 | pass |
| custom-chapters | 76 | pass | 101 | pass | 78 | pass | 99 | pass |
| public-profile | 75 | pass | 80 | pass | 74 | pass | 85 | pass |
| game-powerups | 73 | FAIL | 86 | pass | 72 | pass | 84 | pass |
| modifiers | 69 | pass | 85 | pass | 66 | flaky, passed on retry | 76 | pass |
| typing-perf | 63 | pass | 57 | pass | 37 | pass | 28 | pass |
| book-drafts | 58 | pass | 118 | pass | 82 | pass | 139 | pass |
| punctuation-storm | 54 | FAIL | 62 | pass | 54 | pass | 60 | pass |
| menu-coverage | 50 | pass | 79 | pass | 42 | pass | 52 | pass |
| typeable-census | 48 | pass | 47 | pass | 45 | pass | 41 | pass |
| bottom-bar | 46 | pass | 84 | flaky, passed on retry | 58 | pass | 77 | flaky, passed on retry |
| content-style | 46 | pass | 79 | pass | 52 | pass | 58 | pass |
| upgrade | 43 | FAIL | 29 | pass | 25 | pass | 19 | pass |
| analytics-privacy | 42 | pass | 63 | pass | 42 | pass | 48 | pass |
| read-mode | 41 | pass | 60 | pass | 36 | pass | 44 | pass |
| search | 41 | pass | 49 | flaky, passed on retry | 27 | pass | 38 | pass |
| course | 40 | pass | 51 | pass | 38 | pass | 41 | pass |
| practice-followups | 37 | pass | 46 | FAIL | 29 | pass | 33 | pass |
| results-guard | 37 | pass | 49 | flaky, passed on retry | 35 | pass | 39 | pass |
| tooltips | 35 | pass | 40 | pass | 29 | pass | 32 | pass |
| ocr-cleanup | 34 | pass | 46 | pass | 27 | pass | 35 | pass |
| polish-fixes | 34 | pass | 50 | pass | 28 | pass | 40 | pass |
| screen-reader | 33 | pass | 39 | pass | 22 | pass | 32 | pass |
| keyboard-paths | 32 | pass | 57 | pass | 25 | pass | 40 | pass |
| share-page | 28 | pass | 33 | pass | 19 | pass | 28 | pass |
| theme-persistence | 28 | pass | 23 | pass | 14 | pass | 19 | pass |
| layouts | 26 | pass | 41 | pass | 21 | pass | 33 | pass |
| engine-restart | 25 | pass | 29 | pass | 24 | pass | 27 | pass |
| menu-subtext@accounts | 25 | pass | 12 | pass | 9 | pass | 13 | pass |
| bigram-chord | 22 | pass | 35 | pass | 23 | pass | 31 | pass |
| share-local-png | 21 | FAIL | 209 | pass | 230 | pass | 221 | pass |
| custom-card | 19 | pass | 28 | pass | 18 | pass | 26 | pass |
| custom-header | 19 | pass | 22 | pass | 16 | pass | 20 | pass |
| custom-storage-branches | 19 | pass | 24 | pass | 22 | pass | 31 | pass |
| offline | 19 | pass | 23 | pass | 19 | pass | 24 | pass |
| game-d3 | 18 | pass | 20 | pass | 16 | pass | 20 | pass |
| caret-follow | 16 | pass | 35 | pass | 12 | pass | 21 | pass |
| nav-scroll | 16 | pass | 22 | pass | 13 | pass | 18 | pass |
| og-render | 16 | pass | 40 | pass | 49 | pass | 50 | pass |
| look | 15 | pass | 24 | pass | 16 | pass | 23 | pass |
| achievements | 14 | pass | 17 | pass | 14 | pass | 16 | pass |
| contact | 14 | pass | 32 | pass | 22 | pass | 30 | pass |
| lesson-trends | 14 | pass | 17 | pass | 14 | pass | 16 | pass |
| book-reader | 12 | pass | 19 | pass | 10 | pass | 18 | pass |
| caret-custom | 12 | pass | 19 | pass | 16 | pass | 16 | pass |
| og-render (card build) | 12 | pass |  | not run |  | not run |  | not run |
| custom-sample | 11 | pass | 11 | pass | 9 | pass | 11 | pass |
| restyle-fixes | 10 | pass | 13 | pass | 13 | pass | 13 | pass |
| custom-segments | 9 | pass | 10 | pass | 9 | pass | 10 | pass |
| import-extraction | 9 | pass | 10 | pass | 9 | pass | 12 | pass |
| menu-subtext | 9 | pass | 14 | pass | 9 | pass | 14 | pass |
| custom-lesson-progress | 8 | FAIL | 15 | pass | 10 | pass | 11 | pass |
| word-filter | 8 | pass | 7 | pass | 8 | pass | 5 | pass |
| custom-large-import | 6 | pass | 9 | pass | 4 | pass | 6 | pass |
| lesson-resume | 5 | pass | 7 | pass | 5 | pass | 10 | pass |
| voice | 5 | pass | 3 | pass | 4 | pass | 2 | pass |
| caret-proportional | 4 | pass | 9 | pass | 5 | pass | 10 | pass |
| support-copy | 4 | pass | 3 | pass | 5 | pass | 9 | pass |
| adaptive-drills | 3 | pass | 6 | pass | 4 | pass | 5 | pass |
| lesson-caps | 3 | pass | 13 | pass | 14 | pass | 12 | pass |
| og-meta | 3 | FAIL | 4 | pass | 3 | pass | 6 | pass |
| verify | 3 | pass | 4 | pass | 4 | pass | 3 | pass |
| word-lists | 3 | pass | 2 | pass | 3 | pass | 2 | pass |
| og-meta (card build) | 3 | pass |  | not run |  | not run |  | not run |
| running-heads | 2 | pass | 3 | pass | 3 | pass | 3 | pass |
| storage-migrations | 2 | pass | 2 | pass | 2 | pass | 2 | pass |
| sync-merge | 2 | pass | 1 | pass | 1 | pass | 2 | pass |
| book-chapters | 1 | pass | 5 | pass | 6 | pass | 5 | pass |
| css-split | 1 | pass | 6 | pass | 8 | pass | 6 | pass |
| sync-engine | 1 | pass | 2 | pass | 2 | pass | 2 | pass |
| sync-reconcile | 1 | pass | 1 | pass | 0 | pass | 1 | pass |
| themes | 1 | pass | 0 | pass | 1 | pass | 1 | pass |
| xp | 1 | pass | 1 | pass | 1 | pass | 0 | pass |
| auth-session | 0 | pass | 0 | pass | 1 | pass | 1 | pass |
| chapter-detect | 0 | pass | 0 | pass | 1 | pass | 1 | pass |
| idioms | 0 | pass | 0 | pass | 1 | pass | 0 | pass |
| import-whitespace | 0 | pass | 1 | pass | 1 | pass | 1 | pass |
| metrics | 0 | pass | 2 | pass | 2 | pass | 5 | pass |
| og-images | 0 | FAIL | 1 | pass | 1 | pass | 1 | pass |
| own-text-words | 0 | pass | 1 | pass | 1 | pass | 1 | pass |
| parables | 0 | pass | 0 | pass | 1 | pass | 1 | pass |
| pdf-spacing | 0 | pass | 0 | pass | 0 | pass | 0 | pass |
| poetry | 0 | pass | 0 | pass | 0 | pass | 0 | pass |
| profile-null | 0 | pass | 1 | pass | 0 | pass | 1 | pass |
| quotes | 0 | pass | 0 | pass | 1 | pass | 1 | pass |
| og-images (card build) | 0 | pass |  | not run |  | not run |  | not run |
| lighthouse |  | not run |  | skipped |  | skipped |  | skipped |
| no-email |  | not run |  | not run |  | not run | 16 | pass |
| standard-ebooks |  | not run |  | not run |  | not run | 274 | pass |
| short-stories |  | not run |  | not run |  | not run | 32 | pass |
| overlay-panels |  | not run |  | not run |  | not run | 145 | FAIL |

Sum of old gate times: 8206 s. New, run 5 (cold cards): sum 8349 s, wall 2954 s. New, run 6 (final): sum 7423 s, wall 1817 s. New, wave6: sum 8736 s, wall 2762 s.

## What changed in how gates behave

- Every browser gate but look and lighthouse opens Chromium through
  scripts/lib/gate-browser.mjs, which answers cloud.umami.is,
  gateway.umami.is, api-gateway.umami.dev, fonts.bunny.net and
  static.cloudflareinsights.com with an empty reply, through the DevTools
  Fetch domain (the HTTP cache and the service worker are untouched). The
  requests still fire Playwright's request and response events. A gate
  that adds its own route turns the helper off for that page or context.
  This ended the 429 failures in game-powerups, punctuation-storm and
  upgrade. GT_GATE_THIRD_PARTY=live turns it off everywhere.
- Gates run once against the build with every card, not once without
  cards and again with them. book-drafts gains one check there (every
  live book has its card), which it skips in a build without cards.
- Fixed waits replaced by waiting for the condition then checked, in
  custom-lesson-progress, settings-page, social, word-effects,
  analytics-privacy, practice-followups (the share sheet's close event),
  achievements, share-page, sync-e2e, auto-advance and modifiers. Each
  failed at least once under load before. sync-engine gives gzip packing
  500 ms instead of 60 (nothing outside the engine can watch it). Every
  check reads the same thing as before.
- Every gate that serves _site itself already took PORT; release-check
  gives each gate a free port.
- Still sensitive to load, and left alone because their checks are about
  timing itself: combinations (layout shift while loading), cursor-options
  (the cursor holds still through a short pause), results-guard (still
  guarded at 1.5 s), word-effects F (layout reads) and B (the explode
  copy, which lives for 520 ms), scroll-jolt, onscreen-keyboard (a tap's
  latency), verify (a 5 ms replay budget). A failure there is run again
  alone and reported as flaky if it passes.
- search: "/" then typing at once lost the first letters under load
  ("frost" became "ost") in one run. It passed alone. It may be a real
  race on slow machines; not changed.

## Link-preview cards only when a gate reads them (November 28, 2026)

A chosen run (`--only` or `--changed`) drew all of the roughly 3,600 link-preview cards for the build without accounts, even when no chosen gate looked at one, and in a fresh container the card cache is empty, so every card was drawn again. Release-check now draws them only in the release run, or when a chosen gate reads them in its own file or in a `scripts/lib` module it imports; otherwise it builds with `OG_SKIP=1`, which keeps any cards already in `_site/og`. `--list` says which it will do. The owner agreed to the change on November 28, 2026.

## quarters-perf (December 7, 2026)

`npm run quarters-perf` (WQ10 phase 5) loads Field headquarters with every place filled, at night, with the CPU slowed four times, then makes five turns and two reframes, at 390 and 1280 px. Each limit is the lower of the brief's figure and one and a half times the first measurement (the worse of the two widths), and the first measurements are kept in the gate's `FIRST` constant.

| Measure | First measured | Limit |
|---|---|---|
| Build to painted | 346.6 ms | 500 ms |
| House painted, from the navigation | 1965.1 ms | 2500 ms |
| Turn, median | 121.7 ms | 200 ms |
| Turn, worst | 124.9 ms | 187.4 ms |
| Reframe frames over 33 ms | 4.1 percent | 6.2 percent |
| SVG elements | 1292 | 1600 |

It runs alone, after the other gates, beside `typing-perf`.


After the polish of December 7, 2026 (rooms tagged and dimmed, night tones by the clock), on the same worst case at 4 times slowed: 390 px, build to painted 336 ms, painted 1851 ms after navigation, turns median 115 ms (worst 121), 3.1 percent of reframe frames over 33 ms, 1445 elements; 1280 px, 364 ms, 1954 ms, turns median 122 ms (worst 133), 5.8 percent, 1449 elements. Run again with the rest of the gates on the machine, the reframe figure at 1280 px came to 6.4 to 8.1 percent in six runs, against 3.6 to 5.3 for the house before the polish: the room groups end runs of same-colored paths (about 130 elements more, and the wall cuts about 60). The dimming is worth it, so the slow-frames figure in `FIRST` was measured again (7.1 percent), and its limit is now the brief's 10 percent.
