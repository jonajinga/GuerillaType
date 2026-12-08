# Earned tallies and fewer words

Raised by the owner on December 8, 2026. A board comes first.

## The owner's ideas

- **Tallies that count up.** In the results card's Earned section, each total the run added to: the GuerillaCoin balance, the XP on the current layout's level, and this week's service points. Each shows the total before the run, a "+34" beside it, and the total rolling up to the new one with anime.js (already served by the site: src/assets/vendor/animejs-4.5.0, used by fx/count-up.js and fx/coin-line.js).
- **Fewer words.** Explanations become a short label with the detail in the site's tooltip (Tippy, src/assets/vendor/tippy-6.3.7), not a sentence on the page.

## Proposed (for the board)

- Three rows, each its mark, the new total and the gain: [coin] 1,666 +5; [compass] 10,007 +107, with the level bar filling to its new place; [logbook] 2,196 this week +28. They replace "Your balance went from ... to ...", "XP 10,007, up 107." and "+28 service points, 2,196 this week".
- The roll runs once, when the Earned section first opens or the card first shows it, about 0.9 s, the three a beat apart. With reduced motion the new totals show at once, still. Screen readers read the final sentence, never the moving numbers (as count-up.js does).
- A tooltip on each total gives the words: "GuerillaCoin balance: 1,661 before this run, 1,666 now."
- **The tooltip rule.** A tooltip holds detail a person may want, never something they need to act. It opens by hover, focus and tap, and screen readers read it. Each page keeps at most one short line of explanation visible.
- **Where the words go.** The site declutter (task/declutter-site) applies this rule page by page: each explainer becomes a label with a tooltip, or goes.
