# Handoff: new games, December 26, 2026

Read `plans/new-games.md` first. This note is the short of it and the working facts.

## Where things are

- **Nothing is in the site.** The owner asked for ideas, boards, and trials before any site code, and decides everything here. The plan waits on the six questions of its section 8.
- **Done:** forty-eight ideas, read by two fresh readers; thirteen boards on one private page; six playable trials, each on a private page of its own. The addresses are in the plan, sections 6 and 7.
- **Branch:** `task/new-games`, pushed forward only. It touches only `plans/new-games.md`, `notes/boards/new-games/`, `notes/trials/new-games/`, and this note.

## Working facts

- Serve the trials with `python3 -m http.server 8770 -d notes/trials/new-games`, and all of `notes/` on 8773 for the boards' pictures (`notes/boards/new-games/shoot.mjs`, then `build.mjs`). The pictures and the built page are not committed; a private page is made from `out/`.
- A trial is four files: its page, its script, `kit.js`, and `kit.css`. Its private page takes the page as `index.html` and the other three by their own names.
- `window.__demo` in a trial gives a script the state and the next keys. A script that knows the words cannot judge a game of memory, of reading ahead, or of doubt: it shows that a round works, never that it is good.
- Helpers painted five of the six stages and the three stills from exact briefs, and painted them better than the first two stages written by hand, which were then repainted. A brief that names a finished stage as the standard gets that standard.
- The first rules of Back and Forth let a scripted player win nearly always. A game against a stand-in needs its balance found by simulation before it is shown.

## Not verified

No person has played a trial and nobody has heard one. See the plan, section 9.
