# Handoff: the About page, the comparison, and the Stats fix (December 13 and 14, 2026)

**December 14:** main (release 515) merged in; this work is releases 521 (the About page, order 549) and 522 (the comparison, order 550), renumbered by the coordinating session on December 14. Every gate the coordinating session named has run in both builds and passes, with these notes: `changelog` misses 515 to 518 (other branches; renumbered at ship); `guide-media` fails only on the Depot's three pictures, which look the same as the page today (the difference is in the fingerprint alone, and this branch does not touch that page); `support` was not run (giving is switched off). The calm ceilings were raised for the footer's About row with the coordinating session's approval of December 14 (cc369198). Ready for the coordinating session to ship; nothing is on main.

The session stopped here because the owner's usage for the week was nearly spent. Everything is on `task/about-board`, pushed. Nothing is on main, and nothing is live.

## What is done

- **The home page's link and /about/** (plans/about.md): built, with the owner's answers to the board (every recommendation; pictures kept on phones). About is in the footer and in search.
- **The comparison** (plans/compare.md, sources in plans/compare-sources.md): /compare/, a page for each of ten sites, and the small table on /about/. The owner's words in the session govern its scope; the coordinating session agreed.
- **The rule:** CLAUDE.md and `compare` in `scripts/lib/public-clean-terms.json`. The names of the sites on the comparison pages pass in the comparison's files and the About page alone.
- **Stats at 900 to 1200 px:** its own commit (206cd247). Measured at 1024 px on the built page: the range control now starts at 141 px, under the title, which ends at 125 px.
- **Release notes:** `src/changelog/release-521.md` and `release-522.md` (orders 549 and 550, placeholders), CHANGELOG.md.

## Checked on the last build, both builds

- `calm` for /, /about/, /compare/ and one comparison page: passes. The home page's ceilings were raised by the link alone (14 and 32 words; one more control in the first screen), on the owner's word; the other three pages have their first ceilings. No small target and no small text on any of the four.
- `public-clean` (the repository and the built site), `page-meta`, `voice`: pass.

## Not run yet on December 13 (all run on December 14, above)

- From the coordinating session's list: `no-cut`, `anchors`, `screen-reader`, `site-hygiene`, `offline`, and the menu and search gates, in both builds. The footer has a new row, so `menu-coverage` and `bottom-bar` are the likeliest to speak.
- `guide-media` for the new pictures (your-texts, stats, coach) and `support` with the switch on, for the gift line on /about/.
- `changelog`: run it on the merged branch.
- `check-coach`'s browser half, for the branch `task/coach-empty-words` (9196cad9), which the coordinating session said it would merge.

## Not built

- **The Duels row's picture.** The duels page draws from the account service, which a local build cannot reach; the picture tool needs a step that answers for the service. The row stands with its words alone.
- One site is not in the comparison (it refuses automated visits), and one is thin (only its front page could be read); plans/compare.md names both. About a third of all cells read "Not checked", mostly what sits behind a sign-in. The owner can fill these by hand; plans/compare.md, "Open".
- The board (the owner's private page, linked in plans/about.md) still shows the first drawing: it has no screenshots of the comparison or of the learner's sample.

## To review before it ships

- This site's own column in `src/_data/compare.js`: the counts are from the data, but a few plain claims were written from the guide and not tested by hand (a theme of your own, what works offline, a duel can be live).
- "No" in a comparison column means the place was looked at and the thing was not found; a few rest on a handful of pages. The page says so.

## In this container

Builds: the main tree is accounts off (`_site`), `../gt-on` is the accounts build, a detached worktree at the same commit. `../gt-coach` is the worktree for the Coach wording branch.
