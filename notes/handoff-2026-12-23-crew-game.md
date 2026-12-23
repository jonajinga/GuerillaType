# Handoff: the crew game, December 23, 2026

Branch `task/plan-crew-game`. Nothing is built in the site, and nothing is on main.

## What stands

- **The plan:** `plans/crew-game.md`. Working title only. The owner chose the setting (the airship, The Patchwork) and read and passed the way of calling (typing is the calling) on December 23, 2026.
- **The trial:** `notes/boards/crew-game/`, out of the build. `BRIEF.md` is the game in one page. `crew-rules.js` (pure rules), `crew-mates.js` (seats the game plays), `crew-words.js`, `crew-scene.js`, `crew-sounds.js`, `audio.js`, `crew.js`, `trial.html`, `trial.css`. Serve the repository's root and open `/notes/boards/crew-game/trial.html`.
- **Checks kept with it:** `node notes/boards/crew-game/sim.mjs` (balance, and the invariants), `check-words.mjs` (the site's word filter and the voice's marks over every string), `sounds-check.mjs` (each sound's length and peak), `boards-shoot.mjs` (every screen at 390 and 1440 px in both themes, and what it measures wrong; pictures go to `shots/`, which is not tracked).
- **The owner's private page** holds the trial, the sounds and the boards. `node notes/boards/crew-game/page.mjs <folder>` gathers it again after `boards-shoot.mjs`.

## Agreed with the session planning games together

One base, the room that is live. `plans/games-together.md` (branch `task/plan-keep-the-fire`) writes T1 (the round's proof), T2 (Play now), T3 (a round's limits by game) and T4 (the end card frame); the crew game names them and writes none. That session also drafts `lib/og/figure.js`; the airship needs only a front head and shoulders, cropped by a parameter.

## Decided, and open

The owner chose the airship and the way of calling. The coordinating session, in the owner's place while the owner was away, settled eight more on December 23, 2026: the name All Hands, a whole word lost, the mascot acts, seat colors, three legs together, strangers later, no board at first, the putter off. Four stay open in section 14 of the plan.

## The second art round

The stage is painted with the shared scenery kit (a copy sits in `notes/boards/crew-game/scenery/`; in the site it is `src/assets/js/games/scenery/` on `task/fireworks-shells`), with a place for each leg: `crew-scene.js`, `crew-ship.js`, `crew-places.js`, `crew-paint.js` (a worker), `crew-still.js` (the two settings not chosen). The controls are machines: `crew-controls.js`, `controls.css`. Each seat is drawn through `drawSeat` in `crew-ship.js`, which `lib/og/figure.js` (drafted on `task/plan-keep-the-fire`) is to fill.

## Not verified

No person has played the trial or heard its sounds; no real phone or screen reader; the service's costs are estimates. Section 15 of the plan has the list.

## Next, once the owner has chosen

Release C1 of the plan, on the newest train: the game alone, built from the trial's modules into `src/assets/js/games/` behind the shared shell, with its gate and its place in `balance`.
