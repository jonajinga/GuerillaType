# Handoff: the crew game, December 23, 2026

Branch `task/plan-crew-game`. Nothing is built in the site, and nothing is on main.

## What stands

- **The plan:** `plans/crew-game.md`. Working title only. The owner chose the setting (the airship, The Patchwork) and read and passed the way of calling (typing is the calling) on December 23, 2026.
- **The trial:** `notes/boards/crew-game/`, out of the build. `BRIEF.md` is the game in one page. `crew-rules.js` (pure rules), `crew-mates.js` (seats the game plays), `crew-words.js`, `crew-scene.js`, `crew-sounds.js`, `audio.js`, `crew.js`, `trial.html`, `trial.css`. Serve the repository's root and open `/notes/boards/crew-game/trial.html`.
- **Checks kept with it:** `node notes/boards/crew-game/sim.mjs` (balance, and the invariants), `check-words.mjs` (the site's word filter and the voice's marks over every string), `sounds-check.mjs` (each sound's length and peak), `boards-shoot.mjs` (every screen at 390 and 1440 px in both themes, and what it measures wrong; pictures go to `shots/`, which is not tracked).
- **The owner's private page** holds the trial, the sounds and the boards. `node notes/boards/crew-game/page.mjs <folder>` gathers it again after `boards-shoot.mjs`.

## Agreed with the session planning games together

One base, the room that is live. `plans/games-together.md` (branch `task/plan-keep-the-fire`) writes T1 (the round's proof), T2 (Play now), T3 (a round's limits by game) and T4 (the end card frame); the crew game names them and writes none. That session also drafts `lib/og/figure.js`; the airship needs only a front head and shoulders, cropped by a parameter.

## Waits on the owner

The eleven decisions in section 14 of the plan, each with a recommended answer. The first is the name.

## Not verified

No person has played the trial or heard its sounds; no real phone or screen reader; the service's costs are estimates. Section 15 of the plan has the list.

## Next, once the owner has chosen

Release C1 of the plan: the game alone, built from the trial's modules into `src/assets/js/games/` behind the shared shell, with its gate and its place in `balance`.
