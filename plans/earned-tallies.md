# Earned tallies and fewer words

Raised by the owner on December 8, 2026. A board comes first.

## The owner's ideas

- **Tallies that count up.** In the results card's Earned section, each total the run added to: the GuerillaCoin balance, the XP on the current layout's level, and this week's service points. Each shows the total before the run, a "+34" beside it, and the total rolling up to the new one with anime.js (already served by the site: src/assets/vendor/animejs-4.5.0, used by fx/count-up.js and fx/coin-line.js).
- **Fewer words.** Explanations become a short label with the detail in the site's tooltip (Tippy, src/assets/vendor/tippy-6.3.7), not a sentence on the page.

## The achievements mark (the owner, December 8, 2026)

The stock award icon in the earned row gives way to a medal drawn like the coin, the compass and the logbook (drawings on art/honor-mark, art/honor-mark/draw.mjs, the variants `honor-gorilla-*`). The owner chose:

- At 48 and 96 px: a round brass medal on the short olive drape with a sand stripe, its face in olive enamel with a beaded rim, and the site's gorilla head struck in bright brass, 15 percent smaller than first drawn, with the bandana in the mascot's red (variant `enamel-red-15`).
- At 16 and 24 px, the earned row's size: the plain enamel face with a small brass boss and no head (variant `plain-small`), since a head that small reads only as a speck.
- A single glint across the medal when an achievement is earned, once, with anime.js beside the count, and never with reduced motion.

It ships in this release, served as `depotArt.honor` beside the coin, the logbook and the compass.

## Proposed (for the board)

- Three rows, each its mark, the new total and the gain: [coin] 1,666 +5; [compass] 10,007 +107, with the level bar filling to its new place; [logbook] 2,196 this week +28. They replace "Your balance went from ... to ...", "XP 10,007, up 107." and "+28 service points, 2,196 this week".
- The roll runs once, when the Earned section first opens or the card first shows it, about 0.9 s, the three a beat apart. With reduced motion the new totals show at once, still. Screen readers read the final sentence, never the moving numbers (as count-up.js does).
- A tooltip on each total gives the words: "GuerillaCoin balance: 1,661 before this run, 1,666 now."
- **The tooltip rule.** A tooltip holds detail a person may want, never something they need to act. It opens by hover, focus and tap, and screen readers read it. Each page keeps at most one short line of explanation visible.
- **Where the words go.** The site declutter (task/declutter-site) applies this rule page by page: each explainer becomes a label with a tooltip, or goes.

## Folded into this release (the owner, December 8, 2026)

The owner agreed to build these with the tallies, since they touch the same card and its checks:

- **The daily tile picture leaves the results card** (the white card of filled and hollow squares, `share/daily-picture.js`). It stays wherever else it is used, such as sharing, unless the board shows otherwise.
- **One speed for a run.** On the owner's screen the tile picture read 82.20 wpm and the face 82.16 wpm for the same run. Find which count each uses, and make every place show the face's figure (release 321's rule: one count for a run).
- **No Time section in This run.** Its one useful line, the time typed today, moves to the face, in smaller text under the run's own time figure.

## The board, approved (the owner, December 8, 2026)

The board (six frames: the face, the Earned section, the roll, reduced motion, a tooltip, This run) is approved with these answers:

- **One speed: records keep two decimals.** From release 346 the saved run keeps its speed and raw speed to two decimals (82.16), so the face, the share picture, the video and the personal bests read the same figure. Runs saved before keep what they saved.
- **The medal row is 24 px,** the plain enamel medal like the other three marks, so the four rows are even; the glint crosses the small medal. The gorilla medal shows at 48 px and up (Stats, profiles).
- **Coin reasons go into the coin total's tooltip; new achievement names stay visible,** one short line under the medal row.
- **The service row shows three figures:** the all-time service total, then this week's total beside it, then the run's gain: [logbook] 52,340 · 2,196 this week +28.
- Also, as found on the board: time typed today shows on the face in every layout; the level bar slides from the speed before the run (kept by the run); the achievements total is the count Stats shows; tooltips on the totals are read by screen readers; the daily Share still makes the tile picture, which is no longer shown on the card.
