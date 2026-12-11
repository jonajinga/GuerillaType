# Handoff, December 11, 2026: the guide as a wiki

A session of its own, under a coordinating session that decides for the owner. The owner's request of December 11: rebuild the guide as a wiki, thorough enough for Ask the guide to answer any question, with screenshots, charts, flow charts and tabs.

## State: paused December 11, 2026

The owner paused the work near the week's usage limit. Start again from `plans/guide-wiki.md`, section 7b, which lists what is live, what is ready and what W2b still has to do.

- **Live:** W0 as release 412, W1 as release 415, W2a as release 416.
- **Ready, not merged:** W2b on `task/guide-w2b` (one commit on main at 936159315, numbered 421 until renumbered), with the owner's Read the guide row in the question mark's box. The coordinating session runs the whole release check for it.
- **Not started:** W3 to W11. The work stops here again until the owner says to go on.
- Decisions are in the plan's section 7a. The coordinating session approved each calm raise; each commit names its approval.

## How the work was done here

- An agent on a smaller model built each release from an exact brief in its own worktree; the session reviewed the diff, looked at the pictures, ran the gates and wrote the entries.
- Both builds were built side by side with `OG_SKIP=1` (about six minutes), the accounts build in a copy of the tree, each served with `python3 -m http.server`.
- Pictures: `BASE_URL_OFF=... BASE_URL_ON=... npm run guide-shots` (`--stale` retakes only what `guide-media` would fail).
- The worktrees of this container (`../gt-w1`, `../gt-w2`, `../gt-plan` and their accounts copies) do not outlive it; everything needed is on the branches.

## Not verified

- The size the 283 articles will add to the search index is an estimate; with 48 articles the file is 21.3 KB compressed against a ceiling of 40.
- `plans/search.md` and `plans/live-help.md` were read from their branches (`task/search-plan`, `claude/festive-euler-qfpj8d`); the plan's section 2.7 fits the search plan's site index. The size the guide adds to that index is an estimate until measured.
- Two items of the plan's section 1.4 need a look at the page before they are changed: the count of places in a quarters room, and the sentence about themes still being fixed.
